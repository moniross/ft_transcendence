import { ticket_status } from "@prisma/client";
import Stripe from "stripe";
import { prisma } from "../config/prisma.js";
import { getStripe, toMinorUnits } from "../config/stripe.js";
import { createNotification } from "./notificationsService.js";
import { emitEventInventory, emitNotification } from "../config/socket.js";
import { toNotificationDTO } from "../utils/notificationUtils.js";
import { calculateRemainingTickets } from "../utils/ticketInventory.js";
import { AppError } from "../utils/errors.js";

async function activateTicketForSession(sessionId: string, userId?: string) {
	const ticket = await prisma.tickets.findUnique({
		where: { stripe_session_id: sessionId },
		omit: { stripe_session_id: true },
	});
	if (!ticket) {
		throw new AppError(404, "Checkout not found", "CHECKOUT_NOT_FOUND");
	}
	if (userId && ticket.user_id !== userId) {
		throw new AppError(403, "Checkout does not belong to this user", "CHECKOUT_FORBIDDEN");
	}
	if (ticket.status === "active") {
		return ticket;
	}
	if (ticket.status !== "pending") {
		if (ticket.amount_paid !== null) {
			return ticket;
		}
		throw new AppError(409, "Ticket is no longer pending", "TICKET_NOT_PENDING");
	}

	let session;
	try {
		session = await getStripe().checkout.sessions.retrieve(sessionId);
	} catch (err) {
		if (err instanceof Stripe.errors.StripeError) {
			console.error(err.type, err.message);
			throw new AppError(502, "Payment provider error", "PAYMENT_PROVIDER_ERROR");
		}
		throw err;
	}
	if (session.payment_status !== "paid") {
		throw new AppError(402, "Payment not completed", "PAYMENT_NOT_COMPLETED");
	}
	if (ticket.amount_paid === null || session.amount_total === null) {
		throw new AppError(
			409,
			"Reservation is missing its recorded amount",
			"RESERVATION_AMOUNT_MISSING",
		);
	}
	if (ticket.currency && session.currency !== ticket.currency) {
		throw new AppError(
			409,
			"Paid currency does not match the reservation",
			"PAYMENT_CURRENCY_MISMATCH",
		);
	}
	if (session.amount_total !== toMinorUnits(ticket.amount_paid)) {
		throw new AppError(
			409,
			"Paid amount does not match the reservation",
			"PAYMENT_AMOUNT_MISMATCH",
		);
	}

	const update = await prisma.tickets.updateMany({
		where: { id: ticket.id, status: "pending" },
		data: { status: "active", updated_at: new Date() },
	});
	if (update.count !== 1) {
		const current = await prisma.tickets.findUniqueOrThrow({
			where: { id: ticket.id },
			omit: { stripe_session_id: true },
		});
		if (current.status === "active" || current.amount_paid !== null) {
			return current;
		}
		throw new AppError(409, "Ticket is no longer pending", "TICKET_NOT_PENDING");
	}

	const activatedTicket = await prisma.tickets.findUniqueOrThrow({
		where: { id: ticket.id },
		omit: { stripe_session_id: true },
	});
	const event = await prisma.events.findUniqueOrThrow({
		where: { id: ticket.event_id },
		select: { organizer_id: true },
	});
	const attendeeNotif = await createNotification(
		ticket.user_id,
		"booking",
		{ action: "ticket_booked", ticketId: ticket.id },
		ticket.event_id,
	);
	if (attendeeNotif) {
		emitNotification(ticket.user_id, toNotificationDTO(attendeeNotif));
	}

	const organizerNotif = await createNotification(
		event.organizer_id,
		"booking",
		{ action: "ticket_sold", ticketId: ticket.id },
		ticket.event_id,
	);
	if (organizerNotif) {
		emitNotification(event.organizer_id, toNotificationDTO(organizerNotif));
	}
	return activatedTicket;
}

interface ReleaseGuard {
	requireNoSession?: boolean;
	olderThan?: Date;
}

async function releasePendingTicket(
	ticketId: string,
	guard: ReleaseGuard = {},
): Promise<{ userId: string; eventId: string } | false> {
	const { released, inventory } = await prisma.$transaction(async (tx) => {
		const now = new Date();
		const update = await tx.tickets.updateMany({
			where: {
				id: ticketId,
				status: "pending",
				...(guard.requireNoSession ? { stripe_session_id: null } : {}),
				...(guard.olderThan ? { created_at: { lt: guard.olderThan } } : {}),
			},
			data: {
				status: "cancelled",
				amount_paid: null,
				currency: null,
				cancelled_at: now,
				updated_at: now,
			},
		});
		if (update.count !== 1) {
			return { released: false as const, inventory: null };
		}

		const ticket = await tx.tickets.findUniqueOrThrow({
			where: { id: ticketId },
			select: { event_id: true, user_id: true },
		});
		await tx.$queryRaw`SELECT id FROM "events" WHERE id = ${ticket.event_id} FOR UPDATE`;
		const event = await tx.events.findUniqueOrThrow({
			where: { id: ticket.event_id },
			select: { event_capacity: true, event_status: true },
		});
		let inventory: {
			eventId: string;
			remaining: number | null;
			published: boolean;
		} | null = null;
		if (event.event_capacity !== null) {
			const soldTickets = await tx.tickets.count({
				where: {
					event_id: ticket.event_id,
					status: { not: ticket_status.cancelled },
				},
			});
			const remaining = calculateRemainingTickets(event.event_capacity, soldTickets);
			await tx.events.update({
				where: { id: ticket.event_id },
				data: { remaining_tickets: remaining },
			});
			inventory = {
				eventId: ticket.event_id,
				remaining,
				published: event.event_status === "published",
			};
		}
		return {
			released: { userId: ticket.user_id, eventId: ticket.event_id },
			inventory,
		};
	});

	if (released && inventory?.published && inventory.remaining !== null) {
		emitEventInventory(inventory.eventId, inventory.remaining);
	}

	return released;
}

export { activateTicketForSession, releasePendingTicket };
