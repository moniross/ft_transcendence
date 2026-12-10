import { prisma } from "../config/prisma.js";
import type { TicketQuery, ticketPurchaseForm } from "../types/ticket.types.js";
import { randomUUID } from "node:crypto";
import { STATUS_CODES } from "node:http";
import { AppError } from "../utils/errors.js";
import { calculateRemainingTickets } from "../utils/ticketInventory.js";
import { ticket_status } from "@prisma/client";
import { notifyUser } from "./notificationsService.js";
import { emitEventInventory } from "../config/socket.js";

function canCancelTicket(status: ticket_status, event: { event_status: string; start_date: Date }) {
	return (
		status === ticket_status.active &&
		event.event_status === "published" &&
		new Date(event.start_date) > new Date()
	);
}

async function fetchUserTickets(userId: string, query: TicketQuery) {
	const [tickets, meta] = await prisma.tickets
		.paginate({
			where: { user_id: userId, status: { not: "pending" } },
			orderBy: [{ created_at: "desc" }, { id: "asc" }],
			omit: { stripe_session_id: true },
			include: {
				events: {
					select: {
						id: true,
						title: true,
						event_location: true,
						event_status: true,
						start_date: true,
					},
				},
			},
		})
		.withPages({ page: query.page, limit: query.limit, includePageCount: true });
	return {
		tickets: tickets.map((ticket) => ({
			...ticket,
			canCancel: canCancelTicket(ticket.status, ticket.events),
			events: {
				id: ticket.events.id,
				title: ticket.events.title,
				event_location: ticket.events.event_location,
			},
		})),
		pageCount: meta.pageCount,
		totalCount: meta.totalCount,
	};
}

async function fetchUserTicketById(ticketId: string, userId: string) {
	return prisma.tickets.findFirst({
		where: {
			id: ticketId,
			user_id: userId,
			status: { not: "pending" },
		},
		omit: { stripe_session_id: true },
		include: {
			events: true,
		},
	});
}

async function updateTicketById(ticketId: string, userId: string, new_status: ticket_status) {
	const updatedAt = new Date();
	const cancelledAt = new_status === ticket_status.cancelled ? updatedAt : undefined;
	const checkedInAt = new_status === ticket_status.used ? updatedAt : undefined;

	const { ticket, organizerId, inventory } = await prisma.$transaction(async (db) => {
		const update = await db.tickets.updateMany({
			where: {
				id: ticketId,
				user_id: userId,
				status: ticket_status.active,
			},
			data: {
				status: new_status,
				cancelled_at: cancelledAt,
				checked_in_at: checkedInAt,
				updated_at: updatedAt,
			},
		});

		if (update.count !== 1) {
			throw new AppError(409, `${STATUS_CODES[409]}`, "CONFLICT");
		}

		const ticket = await db.tickets.findUniqueOrThrow({
			where: { id: ticketId },
			omit: { stripe_session_id: true },
			include: { events: { select: { title: true } } },
		});

		let organizerId: string | null = null;
		let inventory: { eventId: string; remaining: number | null; published: boolean } | null =
			null;

		if (new_status === ticket_status.cancelled) {
			await db.$queryRaw`SELECT id FROM "events" WHERE id = ${ticket.event_id} FOR UPDATE`;
			const event = await db.events.findUniqueOrThrow({
				where: { id: ticket.event_id },
				select: {
					event_capacity: true,
					organizer_id: true,
					event_status: true,
				},
			});
			organizerId = event.organizer_id;
			if (event.event_capacity !== null) {
				const soldTickets = await db.tickets.count({
					where: {
						event_id: ticket.event_id,
						status: { not: ticket_status.cancelled },
					},
				});
				const remaining = calculateRemainingTickets(event.event_capacity, soldTickets);
				await db.events.update({
					where: { id: ticket.event_id },
					data: { remaining_tickets: remaining },
				});
				inventory = {
					eventId: ticket.event_id,
					remaining,
					published: event.event_status === "published",
				};
			}
		}

		return { ticket, organizerId, inventory };
	});

	if (inventory?.published && inventory.remaining !== null) {
		emitEventInventory(inventory.eventId, inventory.remaining);
	}

	if (new_status === ticket_status.cancelled) {
		await notifyUser(
			userId,
			"booking",
			{ action: "ticket_cancelled", ticketId: ticket.id },
			ticket.event_id,
		);

		if (organizerId) {
			await notifyUser(
				organizerId,
				"booking",
				{ action: "ticket_cancelled_by_attendee", ticketId: ticket.id },
				ticket.event_id,
			);
		}
	} else if (new_status === ticket_status.used) {
		await notifyUser(
			userId,
			"booking",
			{ action: "ticket_used", ticketId: ticket.id },
			ticket.event_id,
		);
	}

	return ticket;
}

async function createTicketRecord(ticketData: ticketPurchaseForm, userId: string) {
	const { ticket, eventId, organizerId, remaining, eventStatus } = await prisma.$transaction(
		async (tx) => {
			await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${userId.toLowerCase()}))::text AS lock`;
			const event = await tx.events.findUnique({ where: { id: ticketData.eventId } });
			if (!event) {
				throw new AppError(404, `${STATUS_CODES[404]}`, "NOT_FOUND");
			}
			if (event.event_status !== "published") {
				throw new AppError(400, "Event is not available for booking", "EVENT_NOT_BOOKABLE");
			}
			if (event.start_date <= new Date()) {
				throw new AppError(400, "Event has already started", "EVENT_ALREADY_STARTED");
			}
			if (event.price.gt(0)) {
				throw new AppError(
					400,
					"Paid events must be purchased through checkout",
					"PAID_EVENT_REQUIRES_CHECKOUT",
				);
			}
			if (event.remaining_tickets !== null && event.remaining_tickets <= 0) {
				throw new AppError(409, "No tickets remaining for this event", "NO_TICKETS_LEFT");
			}

			if (event.remaining_tickets !== null && event.event_capacity !== null) {
				const reservation = await tx.events.updateMany({
					where: {
						id: ticketData.eventId,
						remaining_tickets: { gt: 0 },
					},
					data: {
						remaining_tickets: { decrement: 1 },
					},
				});
				if (reservation.count !== 1) {
					throw new AppError(
						409,
						"No tickets remaining for this event",
						"NO_TICKETS_LEFT",
					);
				}
			}

			const ticket = await tx.tickets.create({
				data: {
					first_name: ticketData.firstName,
					last_name: ticketData.lastName,
					email: ticketData.email,
					phone_number: ticketData.phoneNumber,
					user_id: userId,
					event_id: ticketData.eventId,
					ticket_code: `tck_${randomUUID()}`,
				},
			});

			let currentRemaining = event.remaining_tickets;
			let currentStatus: string = event.event_status;
			if (event.remaining_tickets !== null) {
				const updatedEvent = await tx.events.findUnique({
					where: { id: event.id },
					select: { remaining_tickets: true, event_status: true },
				});
				if (updatedEvent) {
					currentRemaining = updatedEvent.remaining_tickets;
					currentStatus = updatedEvent.event_status;
				}
			}

			return {
				ticket,
				eventId: event.id,
				organizerId: event.organizer_id,
				remaining: currentRemaining,
				eventStatus: currentStatus,
			};
		},
	);

	if (eventStatus === "published" && remaining !== null) {
		emitEventInventory(eventId, remaining);
	}

	await notifyUser(
		userId,
		"booking",
		{
			action: "ticket_booked",
			ticketId: ticket.id,
		},
		eventId,
	);

	await notifyUser(
		organizerId,
		"booking",
		{
			action: "ticket_sold",
			ticketId: ticket.id,
		},
		eventId,
	);
	return ticket;
}

async function fetchOrganizerTickets(organizerId: string, query: TicketQuery) {
	const [tickets, meta] = await prisma.tickets
		.paginate({
			where: { events: { organizer_id: organizerId }, status: { not: "pending" } },
			orderBy: [{ created_at: "desc" }, { id: "asc" }],
			omit: { stripe_session_id: true },
		})
		.withPages({ page: query.page, limit: query.limit, includePageCount: true });
	const soldItems = await prisma.tickets.count({
		where: {
			events: { organizer_id: organizerId },
			status: { notIn: ["pending", "cancelled"] },
		},
	});
	return { tickets, pageCount: meta.pageCount, totalCount: meta.totalCount, soldItems };
}

async function fetchOrganizerTicketByCode(ticketCode: string, organizerId: string) {
	return prisma.tickets.findFirst({
		where: {
			ticket_code: ticketCode,
			events: {
				organizer_id: organizerId,
			},
		},
		include: {
			events: true,
		},
	});
}

export {
	canCancelTicket,
	fetchUserTickets,
	fetchUserTicketById,
	createTicketRecord,
	fetchOrganizerTickets,
	fetchOrganizerTicketByCode,
	updateTicketById,
};
