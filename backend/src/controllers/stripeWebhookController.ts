import { type Request, type Response } from "express";
import { getStripe, isStripeConfigured } from "../config/stripe.js";
import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/errors.js";
import {
	activateTicketForSession,
	releasePendingTicket,
} from "../services/checkoutFulfilmentService.js";
import { notifyAdmins, notifyEventChange } from "../services/notificationsService.js";

const stripeWebhook = async (req: Request, res: Response) => {
	if (!isStripeConfigured()) {
		console.error("STRIPE_SECRET_KEY is not defined");
		return res.status(500).json({ status: "error", code: "INTERNAL_SERVER_ERROR" });
	}

	const secret = process.env.STRIPE_WEBHOOK_SECRET;
	if (!secret) {
		console.error("STRIPE_WEBHOOK_SECRET is not defined");
		return res.status(500).json({ status: "error", code: "INTERNAL_SERVER_ERROR" });
	}

	let event;
	try {
		event = getStripe().webhooks.constructEvent(
			req.body as Buffer,
			req.headers["stripe-signature"] as string,
			secret,
		);
	} catch (err) {
		console.error("Invalid Stripe webhook signature:", err);
		return res.status(400).json({ status: "error", code: "VALIDATION_ERROR" });
	}

	try {
		if (event.type === "checkout.session.completed") {
			const session = event.data.object;
			await activateTicketForSession(session.id);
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
		console.error(`[Stripe webhook] Failed to handle ${event.type}:`, err);
		if (err instanceof AppError && err.statusCode >= 400 && err.statusCode < 500) {
			// The charge already happened, so a retry will not help and Stripe would
			// keep replaying for days. Say loudly what needs a manual refund.
			if (
				event.type === "checkout.session.completed" &&
				event.data.object.payment_status === "paid"
			) {
				if (err instanceof AppError && err.code === "CHECKOUT_NOT_FOUND") {
					const session = event.data.object;
					const userId = session.metadata?.userId ?? session.client_reference_id;
					if (userId) {
						await notifyEventChange([userId], { action: "payment_needs_refund" }, null);
					}
					await notifyAdmins({ action: "payment_needs_refund" });
				}
				console.error(
					"[Stripe webhook] Paid session has no ticket, refund it in Stripe:",
					event.data.object.id,
					event.data.object.amount_total,
					event.data.object.currency,
				);
			}
			return res.status(200).json({ received: true });
		}
		return res.status(500).json({ status: "error", code: "INTERNAL_SERVER_ERROR" });
	}

	return res.status(200).json({ received: true });
};

export { stripeWebhook };
