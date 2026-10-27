import { prisma } from "../config/prisma.js";
import type { ticketPurchaseForm } from "../types/ticket.types.js";
import { randomUUID } from "node:crypto";
import { STATUS_CODES } from "node:http";
import { AppError } from "../utils/errors.js";
import { ticket_status } from "@prisma/client";
import type { Prisma } from "@prisma/client";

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
	let cancelledAt: Date | undefined;
	let checkedInAt: Date | undefined;
	if (new_status === ticket_status.cancelled) {
		cancelledAt = updatedAt;
	}
	if (new_status === ticket_status.used) {
		checkedInAt = updatedAt;
	}

	async function updateTicket(db: Prisma.TransactionClient) {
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
			where: {
				id: ticketId,
			},
		});
		if (new_status === ticket_status.cancelled) {
			await db.events.update({
				where: {
					id: ticket.event_id,
				},
				data: {
					remaining_tickets: { increment: 1 },
				},
			});
		}

		return ticket;
	}

	if (new_status === ticket_status.cancelled) {
		return prisma.$transaction(updateTicket);
	}
	return updateTicket(prisma);
}

async function createTicketRecord(ticketData: ticketPurchaseForm, userId: string) {
	return prisma.$transaction(async (tx) => {
		const event = await tx.events.findUnique({ where: { id: ticketData.eventId } });
		if (!event) {
			throw new AppError(404, `${STATUS_CODES[404]}`);
		}
		const invalid_purchase =
			!event.is_published ||
			event.event_status !== "published" ||
			event.remaining_tickets === null ||
			event.remaining_tickets <= 0;
		if (invalid_purchase) {
			throw new AppError(400, `${STATUS_CODES[400]}`);
		}

		await tx.events.update({
			where: {
				id: ticketData.eventId,
				remaining_tickets: { gt: 0 },
			},
			data: {
				remaining_tickets: { decrement: 1 },
			},
		});

		return tx.tickets.create({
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
	});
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
