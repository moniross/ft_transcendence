import { randomUUID } from "node:crypto";
import Stripe from "stripe";

import { prisma } from "../config/prisma.js";
import { getStripe, toMinorUnits } from "../config/stripe.js";
import type { ticketPurchaseForm } from "../types/ticket.types.js";
import { AppError } from "../utils/errors.js";
import { activateTicketForSession, releasePendingTicket } from "./checkoutFulfilmentService.js";

const MAX_OPEN_CHECKOUTS = 3;

interface CheckoutSession {
	url: string;
	sessionId: string;
	ticketId: string;
	resumed: boolean;
}

async function findPendingTicket(userId: string, eventId: string) {
	return prisma.tickets.findFirst({
		where: { user_id: userId, event_id: eventId, status: "pending" },
		orderBy: { created_at: "desc" },
		select: { id: true, stripe_session_id: true, created_at: true },
	});
}

function successUrl(frontendUrl: string, eventId: string, sessionId: string) {
	return `${frontendUrl}/?event=${eventId}&checkout=success&session_id=${sessionId}`;
}

// The pending ticket is the checkout's identity, not a request id kept in the
// browser. A second tab, a reload and a retry all resolve the same session from
// the database, so none of them can hold a stale handle to a finished checkout.
async function resumeCheckout(
	userId: string,
	eventId: string,
	frontendUrl: string,
): Promise<CheckoutSession | null> {
	let pending = await findPendingTicket(userId, eventId);
	if (!pending) {
		return null;
	}
	if (!pending.stripe_session_id) {
		// The row is written before the session so its id can be the idempotency
		// key; a concurrent request can land in that gap and must retry. If the
		// gap never closed, the attempt died before reaching Stripe, so give the
		// seat back instead of turning it into a fifteen-minute dead end.
		if (Date.now() - pending.created_at.getTime() > 60_000) {
			// Guarded release: if the session landed in the meantime, this does
			// nothing and the attempt stays resumable.
			const released = await releasePendingTicket(pending.id, {
				requireNoSession: true,
				olderThan: new Date(Date.now() - 60_000),
			});
			if (released) {
				return null;
			}
			pending = await findPendingTicket(userId, eventId);
			if (!pending) {
				return null;
			}
		}
		if (!pending.stripe_session_id) {
			throw new AppError(425, "Checkout is starting");
		}
	}

	let session;
	try {
		session = await getStripe().checkout.sessions.retrieve(pending.stripe_session_id);
	} catch (err) {
		if (err instanceof Stripe.errors.StripeError && err.code === "resource_missing") {
			await releasePendingTicket(pending.id);
			return null;
		}
		throw err;
	}

	if (session.status === "open" && session.url) {
		return {
			url: session.url,
			sessionId: session.id,
			ticketId: pending.id,
			resumed: true,
		};
	}

	if (session.payment_status === "paid") {
		// Paid but the webhook has not landed yet. Activate now and send the user
		// to the return page instead of showing a payment error.
		const ticket = await activateTicketForSession(session.id, userId);
		return {
			url: successUrl(frontendUrl, eventId, session.id),
			sessionId: session.id,
			ticketId: ticket.id,
			resumed: true,
		};
	}

	// Expired or completed unpaid: give the seat back and start a fresh attempt.
	await releasePendingTicket(pending.id);
	return null;
}

async function createCheckoutSession(
	userId: string,
	data: ticketPurchaseForm,
): Promise<CheckoutSession> {
	const frontendUrl = process.env.FRONTEND_URL || "https://localhost:8443";

	const resumed = await resumeCheckout(userId, data.eventId, frontendUrl);
	if (resumed) {
		return resumed;
	}

	const event = await prisma.events.findUnique({ where: { id: data.eventId } });
	if (!event) {
		throw new AppError(404, "Event not found");
	}
	if (event.event_status !== "published") {
		throw new AppError(400, "Event is not available for booking");
	}
	if (event.start_date <= new Date()) {
		throw new AppError(400, "Event has already started");
	}
	if (event.price.lte(0)) {
		throw new AppError(400, "Free events do not need checkout");
	}
	if (event.remaining_tickets !== null && event.remaining_tickets <= 0) {
		throw new AppError(409, "No tickets remaining for this event");
	}

	const openTotal = await prisma.tickets.count({
		where: { user_id: userId, status: "pending" },
	});
	if (openTotal >= MAX_OPEN_CHECKOUTS) {
		throw new AppError(409, "Too many checkouts in progress");
	}

	const ticket = await prisma.$transaction(async (tx) => {
		// Serialize per user so the cap and the "already starting" check cannot be
		// passed twice by concurrent requests.
		await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${userId}))::text AS lock`;
		const pending = await tx.tickets.findMany({
			where: { user_id: userId, status: "pending" },
			select: { event_id: true },
		});
		if (pending.some((row) => row.event_id === event.id)) {
			throw new AppError(425, "Checkout is starting");
		}
		if (pending.length >= MAX_OPEN_CHECKOUTS) {
			throw new AppError(409, "Too many checkouts in progress");
		}

		if (event.remaining_tickets !== null && event.event_capacity !== null) {
			const reservation = await tx.events.updateMany({
				where: {
					id: data.eventId,
					remaining_tickets: { gt: 0 },
				},
				data: { remaining_tickets: { decrement: 1 } },
			});
			if (reservation.count !== 1) {
				throw new AppError(409, "No tickets remaining for this event");
			}
		}

		return tx.tickets.create({
			data: {
				first_name: data.firstName,
				last_name: data.lastName,
				email: data.email,
				phone_number: data.phoneNumber,
				user_id: userId,
				event_id: event.id,
				ticket_code: `tck_${randomUUID()}`,
				status: "pending",
				amount_paid: event.price,
				currency: "mad",
			},
		});
	});

	const sessionParams = {
		mode: "payment",
		allowed_payment_method_types: ["card"],
		line_items: [
			{
				quantity: 1,
				price_data: {
					currency: "mad",
					unit_amount: toMinorUnits(event.price),
					product_data: { name: event.title },
				},
			},
		],
		success_url: `${frontendUrl}/?event=${event.id}&checkout=success&session_id={CHECKOUT_SESSION_ID}`,
		cancel_url: `${frontendUrl}/?event=${event.id}&checkout=cancelled`,
		client_reference_id: userId,
		metadata: { userId, eventId: event.id, ticketId: ticket.id },
	};

	let session;
	try {
		// The ticket exists before the call, so the key identifies a row we can
		// resume instead of relying on Stripe's response cache.
		session = await getStripe().checkout.sessions.create(sessionParams, {
			idempotencyKey: ticket.id,
		});
	} catch (err) {
		await releasePendingTicket(ticket.id);
		if (err instanceof Stripe.errors.StripeError) {
			console.error(err.type, err.message);
			throw new AppError(502, "Payment provider error");
		}
		throw err;
	}

	if (!session.url) {
		await releasePendingTicket(ticket.id);
		throw new AppError(502, "Unable to start checkout");
	}

	// Attach only while the row is still the pending attempt it was created as.
	// Another request may have released it during a slow Stripe call; attaching
	// the session anyway would charge for a seat that is already back on sale.
	const attached = await prisma.tickets.updateMany({
		where: { id: ticket.id, status: "pending", stripe_session_id: null },
		data: { stripe_session_id: session.id },
	});
	if (attached.count !== 1) {
		try {
			await getStripe().checkout.sessions.expire(session.id);
		} catch {
			// The session expires on its own; the important part is not to use it.
		}
		throw new AppError(425, "Checkout is starting");
	}

	return {
		url: session.url,
		sessionId: session.id,
		ticketId: ticket.id,
		resumed: false,
	};
}

export { createCheckoutSession };
