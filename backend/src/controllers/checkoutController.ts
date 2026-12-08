import { type Request, type Response } from "express";
import { STATUS_CODES } from "http";
import Stripe from "stripe";
import { getStripe } from "../config/stripe.js";
import { prisma } from "../config/prisma.js";
import { createCheckoutSession } from "../services/checkoutService.js";
import {
	activateTicketForSession,
	releasePendingTicket,
} from "../services/checkoutFulfilmentService.js";
import { notifyEventChange } from "../services/notificationsService.js";
import { ticketPurchaseForm } from "../validations/ticketValidation.js";
import { uuidSchema } from "../validations/globalValidation.js";
import { AppError } from "../utils/errors.js";

const createCheckout = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const parsed = ticketPurchaseForm.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: STATUS_CODES[400],
			});
		}

		const { url, sessionId, resumed } = await createCheckoutSession(userId, parsed.data);
		res.status(resumed ? 200 : 201).json({ status: "success", data: { url, sessionId } });
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				...(err.code && { code: err.code }),
				message: err.message,
			});
		}
		console.error(`Error creating checkout session: ${err}`);
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: STATUS_CODES[500],
		});
	}
};

const getCheckoutStatus = async (req: Request, res: Response) => {
	try {
		const sessionId = req.params.sessionId;
		if (typeof sessionId !== "string" || sessionId.length === 0) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: STATUS_CODES[400],
			});
		}
		const ticket = await activateTicketForSession(sessionId, req.user!.id);
		return res.status(200).json({ status: "success", data: ticket });
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				...(err.code && { code: err.code }),
				message: err.message,
			});
		}
		console.error(`Error retrieving checkout status: ${err}`);
		return res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: STATUS_CODES[500],
		});
	}
};

const cancelCheckout = async (req: Request<{ ticketId: string }>, res: Response) => {
	try {
		const parsedId = uuidSchema.safeParse(req.params.ticketId);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: STATUS_CODES[400],
			});
		}
		const userId = req.user!.id;
		const record = await prisma.tickets.findUnique({ where: { id: parsedId.data } });
		if (!record) {
			throw new AppError(404, "Checkout not found", "CHECKOUT_NOT_FOUND");
		}
		const { stripe_session_id: sessionId, ...ticket } = record;
		if (ticket.user_id !== userId) {
			throw new AppError(403, "Checkout does not belong to this user", "CHECKOUT_FORBIDDEN");
		}
		if (ticket.status !== "pending") {
			if (ticket.amount_paid !== null) {
				return res.status(200).json({ status: "success", data: ticket });
			}
			if (ticket.status === "cancelled") {
				return res.status(200).json({ status: "success", data: { released: false } });
			}
			throw new AppError(409, "Ticket is no longer pending", "TICKET_NOT_PENDING");
		}
		if (!sessionId) {
			throw new AppError(425, "Checkout is starting", "CHECKOUT_IN_PROGRESS");
		}

		let session: Stripe.Checkout.Session;
		try {
			session = await getStripe().checkout.sessions.retrieve(sessionId);
		} catch (err) {
			if (err instanceof Stripe.errors.StripeError && err.code === "resource_missing") {
				const released = await releasePendingTicket(ticket.id);
				return res.status(200).json({
					status: "success",
					data: { released: Boolean(released) },
				});
			}
			throw err;
		}
		if (session.payment_status === "paid") {
			const activated = await activateTicketForSession(sessionId, userId);
			return res.status(200).json({ status: "success", data: activated });
		}

		if (session.status === "open") {
			try {
				await getStripe().checkout.sessions.expire(sessionId);
			} catch (err) {
				if (!(err instanceof Stripe.errors.StripeError)) {
					throw err;
				}
				console.error(err.type, err.message);
				const fresh = await getStripe().checkout.sessions.retrieve(sessionId);
				if (fresh.payment_status === "paid") {
					const activated = await activateTicketForSession(sessionId, userId);
					return res.status(200).json({ status: "success", data: activated });
				}
				if (fresh.status === "open") {
					throw new AppError(502, "Payment provider error", "PAYMENT_PROVIDER_ERROR");
				}
			}
		}

		const released = await releasePendingTicket(ticket.id);
		if (released) {
			await notifyEventChange(
				[released.userId],
				{ action: "checkout_expired" },
				released.eventId,
			);
		}
		return res.status(200).json({
			status: "success",
			data: { released: Boolean(released) },
		});
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				...(err.code && { code: err.code }),
				message: err.message,
			});
		}
		if (err instanceof Stripe.errors.StripeError) {
			console.error(err.type, err.message);
			return res.status(502).json({
				status: "error",
				code: "PAYMENT_PROVIDER_ERROR",
				message: "Payment provider error",
			});
		}
		console.error(`Error cancelling checkout: ${err}`);
		return res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: STATUS_CODES[500],
		});
	}
};

export { createCheckout, getCheckoutStatus, cancelCheckout };
