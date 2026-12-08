import { readFileSync } from "node:fs";
import { type Request, type Response } from "express";
import { STATUS_CODES } from "node:http";
import type Stripe from "stripe";
import { getStripe, isStripeConfigured } from "../config/stripe.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/errors.js";
import {
	activateTicketForSession,
	releasePendingTicket,
} from "../services/checkoutFulfilmentService.js";
import { notifyAdmins, notifyEventChange } from "../services/notificationsService.js";

const DEFAULT_WEBHOOK_SECRET_FILE = "/run/stripe/webhook-secret";

const resolveWebhookSecret = (): string | undefined => {
	const fromEnv = process.env.STRIPE_WEBHOOK_SECRET?.trim();
	if (fromEnv) {
		return fromEnv;
	}
	const secretFile =
		process.env.STRIPE_WEBHOOK_SECRET_FILE?.trim() || DEFAULT_WEBHOOK_SECRET_FILE;
	try {
		const fromFile = readFileSync(secretFile, "utf8").trim();
		return fromFile || undefined;
	} catch {
		return undefined;
	}
};

const errorMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err));

const stripeWebhook = async (req: Request, res: Response) => {
	if (!isStripeConfigured()) {
		console.error("STRIPE_SECRET_KEY is not defined");
		return res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: STATUS_CODES[500],
		});
	}

	const secret = resolveWebhookSecret();
	if (!secret) {
		console.error("STRIPE_WEBHOOK_SECRET is not defined");
		return res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: STATUS_CODES[500],
		});
	}

	let event;
	try {
		event = getStripe().webhooks.constructEvent(
			req.body as Buffer,
			req.headers["stripe-signature"] as string,
			secret,
		);
	} catch (err) {
		console.error(`Invalid Stripe webhook signature: ${errorMessage(err)}`);
		return res.status(400).json({
			status: "error",
			code: "VALIDATION_ERROR",
			message: STATUS_CODES[400],
		});
	}

	let completedSession: Stripe.Checkout.Session | undefined;
	try {
		if (event.type === "checkout.session.completed") {
			completedSession = event.data.object as Stripe.Checkout.Session;
			await activateTicketForSession(completedSession.id);
		} else if (event.type === "checkout.session.expired") {
			const session = event.data.object;
			const ticket = await prisma.tickets.findUnique({
				where: { stripe_session_id: session.id },
				select: { id: true },
			});
			if (ticket) {
				const released = await releasePendingTicket(ticket.id);
				if (released) {
					await notifyEventChange(
						[released.userId],
						{ action: "checkout_expired" },
						released.eventId,
					);
				}
			}
		}
	} catch (err) {
		console.error(`[Stripe webhook] Failed to handle ${event.type}: ${errorMessage(err)}`);
		if (err instanceof AppError && err.statusCode >= 400 && err.statusCode < 500) {
			if (completedSession && completedSession.payment_status === "paid") {
				const userId =
					completedSession.metadata?.userId ?? completedSession.client_reference_id;
				if (userId) {
					await notifyEventChange([userId], { action: "payment_needs_refund" }, null);
				}
				await notifyAdmins({ action: "payment_needs_refund" });
				console.error(
					"[Stripe webhook] Paid session could not be fulfilled, refund it in Stripe:",
					completedSession.id,
					completedSession.amount_total,
					completedSession.currency,
					err.code,
				);
			}
			return res.status(200).json({ received: true });
		}
		return res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: STATUS_CODES[500],
		});
	}

	return res.status(200).json({ received: true });
};

export { stripeWebhook };
