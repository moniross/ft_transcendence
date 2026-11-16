import { prisma } from "../config/prisma.js";
import type { ticketPurchaseForm } from "../types/ticket.types.js";
import { randomUUID } from "node:crypto";
import { STATUS_CODES } from "node:http";
import { AppError } from "../utils/errors.js";
import { calculateRemainingTickets } from "../utils/ticketInventory.js";
import { ticket_status } from "@prisma/client";
import { createNotification } from "./notificationsService.js";
import { emitNotification } from "../config/socket.js";

async function fetchUserTickets(userId: string) {
	return prisma.tickets.findMany({
		where: {
			user_id: userId,
		},
	});
}

async function fetchUserTicketById(ticketId: string, userId: string) {
	return prisma.tickets.findFirst({
		where: {
			id: ticketId,
			user_id: userId,
		},
		include: {
			events: true,
		},
	});
}

async function updateTicketById(ticketId: string, userId: string, new_status: ticket_status) {
	const updatedAt = new Date();
	const cancelledAt = new_status === ticket_status.cancelled ? updatedAt : undefined;
	const checkedInAt = new_status === ticket_status.used ? updatedAt : undefined;

	const { ticket, organizerId } = await prisma.$transaction(async (db) => {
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
			throw new AppError(409, `${STATUS_CODES[409]}`);
		}

		const ticket = await db.tickets.findUniqueOrThrow({
			where: { id: ticketId },
		});

		let organizerId: string | null = null;

		if (new_status === ticket_status.cancelled) {
			const event = await db.events.findUniqueOrThrow({
				where: { id: ticket.event_id },
				select: {
					event_capacity: true,
					organizer_id: true,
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

				await db.events.update({
					where: { id: ticket.event_id },
					data: {
						remaining_tickets: calculateRemainingTickets(
							event.event_capacity,
							soldTickets,
						),
					},
				});
			}
		}

		return { ticket, organizerId };
	});

	if (new_status === ticket_status.cancelled) {
		const notif = await createNotification(
			userId,
			prisma,
			"booking",
			{ action: "ticket_cancelled", ticketId: ticket.id },
			ticket.event_id,
		);

		if (notif) {
			emitNotification(userId, notif);
		}

		if (organizerId) {
			const organizerNotif = await createNotification(
				organizerId,
				prisma,
				"booking",
				{ action: "ticket_cancelled", ticketId: ticket.id },
				ticket.event_id,
			);

			if (organizerNotif) {
				emitNotification(organizerId, organizerNotif);
			}
		}
	} else if (new_status === ticket_status.used) {
		const notif = await createNotification(
			userId,
			prisma,
			"booking",
			{ action: "ticket_used", ticketId: ticket.id },
			ticket.event_id,
		);

		if (notif) {
			emitNotification(userId, notif);
		}
	}

	return ticket;
}

async function createTicketRecord(ticketData: ticketPurchaseForm, userId: string) {
	const { ticket, eventId, organizerId } = await prisma.$transaction(async (tx) => {
		const event = await tx.events.findUnique({ where: { id: ticketData.eventId } });
		if (!event) {
			throw new AppError(404, `${STATUS_CODES[404]}`);
		}
		if (!event.is_published || event.event_status !== "published") {
			throw new AppError(400, "Event is not available for booking");
		}
		if (event.remaining_tickets !== null && event.remaining_tickets <= 0) {
			throw new AppError(409, "No tickets remaining for this event");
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
				throw new AppError(409, "No tickets remaining for this event");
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

		return { ticket, eventId: event.id, organizerId: event.organizer_id };
	});
	const attendeeNotif = await createNotification(
		userId,
		prisma,
		"booking",
		{
			action: "ticket_booked",
			ticketId: ticket.id,
		},
		eventId,
	);
	if (attendeeNotif) {
		emitNotification(userId, attendeeNotif);
	}

	const organizerNotif = await createNotification(
		organizerId,
		prisma,
		"booking",
		{
			action: "ticket_booked",
			ticketId: ticket.id,
		},
		eventId,
	);
	if (organizerNotif) {
		emitNotification(organizerId, organizerNotif);
	}
	return ticket;
}

async function fetchOrganizerTickets(organizerId: string) {
	return prisma.tickets.findMany({
		where: {
			events: {
				organizer_id: organizerId,
			},
		},
	});
}

async function fetchOrganizerTicketById(ticketId: string, organizerId: string) {
	return prisma.tickets.findFirst({
		where: {
			id: ticketId,
			events: {
				organizer_id: organizerId,
			},
		},
	});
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

async function fetchAllTickets() {
	return prisma.tickets.findMany();
}

async function fetchTicketById(ticketId: string) {
	return prisma.tickets.findFirst({
		where: {
			id: ticketId,
		},
	});
}

export {
	fetchUserTickets,
	fetchUserTicketById,
	createTicketRecord,
	fetchOrganizerTickets,
	fetchOrganizerTicketById,
	fetchOrganizerTicketByCode,
	fetchAllTickets,
	fetchTicketById,
	updateTicketById,
};
