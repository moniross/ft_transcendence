import { type Response, type Request } from "express";
import { STATUS_CODES } from "http";
import { uuidSchema } from "../validations/globalValidation.js";
import {
	canCancelTicket,
	fetchUserTickets,
	fetchUserTicketById,
	createTicketRecord,
	fetchOrganizerTickets,
	fetchOrganizerTicketById,
	fetchOrganizerTicketByCode,
	fetchAllTickets,
	fetchTicketById,
	updateTicketById,
} from "../services/ticketService.js";
import {
	ticketPurchaseForm,
	ticketCheckInFormSchema,
	ticketQuerySchema,
} from "../validations/ticketValidation.js";
import { AppError } from "../utils/errors.js";
import { ticket_status } from "@prisma/client";

const getUserTickets = async (req: Request, res: Response) => {
	try {
		const query = Object.fromEntries(
			Object.entries(req.query).filter(
				([, value]) => typeof value !== "string" || value.trim() !== "",
			),
		);
		const parsed = ticketQuerySchema.safeParse(query);
		if (!parsed.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsed.error.issues[0].message });
		}
		const userId = req.user!.id;
		const { tickets, pageCount, totalCount } = await fetchUserTickets(userId, parsed.data);
		res.status(200).json({
			status: "success",
			message: STATUS_CODES[200],
			data: tickets,
			meta: {
				page: parsed.data.page,
				limit: parsed.data.limit,
				totalPages: pageCount,
				totalItems: totalCount,
			},
		});
	} catch (err) {
		console.error(`Error getting user tickets: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const getUserTicketById = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const parsed = uuidSchema.safeParse(req.params.id);

		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}

		const ticket = await fetchUserTicketById(parsed.data, userId);
		if (!ticket) {
			return res.status(404).json({ status: "error", message: STATUS_CODES[404] });
		}
		res.status(200).json({ status: "success", message: STATUS_CODES[200], data: ticket });
	} catch (err) {
		console.error(`Error getting user ticket by id: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const createUserTicket = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const parsed = ticketPurchaseForm.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}
		const purchaseForm = parsed.data;

		const ticket = await createTicketRecord(purchaseForm, userId);
		res.status(201).json({ status: "success", message: STATUS_CODES[201], data: ticket });
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({ status: "error", message: err.message });
		}
		console.error(`Error creating user ticket: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const cancelUserTicket = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const parsed = uuidSchema.safeParse(req.params.id);

		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}

		const ticket = await fetchUserTicketById(parsed.data, userId);
		if (!ticket) {
			return res.status(404).json({ status: "error", message: STATUS_CODES[404] });
		}
		if (ticket.status !== ticket_status.active) {
			return res.status(409).json({ status: "error", message: STATUS_CODES[409] });
		}
		if (!canCancelTicket(ticket.status, ticket.events)) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}

		const cancelledTicket = await updateTicketById(ticket.id, userId, ticket_status.cancelled);
		res.status(200).json({
			status: "success",
			message: STATUS_CODES[200],
			data: cancelledTicket,
		});
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({ status: "error", message: err.message });
		}
		console.error(`Error cancelling user ticket: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const getOrgAllTickets = async (req: Request, res: Response) => {
	try {
		const query = Object.fromEntries(
			Object.entries(req.query).filter(
				([, value]) => typeof value !== "string" || value.trim() !== "",
			),
		);
		const parsed = ticketQuerySchema.safeParse(query);
		if (!parsed.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsed.error.issues[0].message });
		}
		const userId = req.user!.id;
		const { tickets, pageCount, totalCount } = await fetchOrganizerTickets(userId, parsed.data);
		res.status(200).json({
			status: "success",
			message: STATUS_CODES[200],
			data: tickets,
			meta: {
				page: parsed.data.page,
				limit: parsed.data.limit,
				totalPages: pageCount,
				totalItems: totalCount,
			},
		});
	} catch (err) {
		console.error(`Error getting organization tickets: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const getOrgTicketById = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const parsed = uuidSchema.safeParse(req.params.id);

		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}

		const ticket = await fetchOrganizerTicketById(parsed.data, userId);
		if (!ticket) {
			return res.status(404).json({ status: "error", message: STATUS_CODES[404] });
		}
		res.status(200).json({ status: "success", message: STATUS_CODES[200], data: ticket });
	} catch (err) {
		console.error(`Error getting organization ticket by id: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const checkinTicket = async (req: Request, res: Response) => {
	const parsed = ticketCheckInFormSchema.safeParse(req.body);
	if (!parsed.success) {
		return res.status(400).json({
			status: "error",
			message: STATUS_CODES[400],
		});
	}

	try {
		const userId = req.user!.id;
		const ticket = await fetchOrganizerTicketByCode(parsed.data.ticketCode, userId);
		if (!ticket) {
			return res.status(404).json({ status: "error", message: STATUS_CODES[404] });
		}
		if (ticket.status !== ticket_status.active) {
			return res.status(409).json({ status: "error", message: STATUS_CODES[409] });
		}
		const eventDate = new Date(ticket.events.start_date);
		const startOfEventDay = new Date(
			eventDate.getFullYear(),
			eventDate.getMonth(),
			eventDate.getDate(),
		);
		if (ticket.events.event_status !== "published" || new Date() < startOfEventDay) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}

		const checkedInTicket = await updateTicketById(
			ticket.id,
			ticket.user_id,
			ticket_status.used,
		);
		return res
			.status(200)
			.json({ status: "success", message: STATUS_CODES[200], data: checkedInTicket });
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({ status: "error", message: err.message });
		}
		console.error(`Error checking in organizer ticket: ${err}`);
		return res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const getAllTickets = async (req: Request, res: Response) => {
	try {
		const query = Object.fromEntries(
			Object.entries(req.query).filter(
				([, value]) => typeof value !== "string" || value.trim() !== "",
			),
		);
		const parsed = ticketQuerySchema.safeParse(query);
		if (!parsed.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsed.error.issues[0].message });
		}
		const { tickets, pageCount, totalCount } = await fetchAllTickets(parsed.data);
		res.status(200).json({
			status: "success",
			message: STATUS_CODES[200],
			data: tickets,
			meta: {
				page: parsed.data.page,
				limit: parsed.data.limit,
				totalPages: pageCount,
				totalItems: totalCount,
			},
		});
	} catch (err) {
		console.error(`Error getting tickets: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const getTicketById = async (req: Request, res: Response) => {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}

		const ticket = await fetchTicketById(parsed.data);
		if (!ticket) {
			return res.status(404).json({ status: "error", message: STATUS_CODES[404] });
		}
		res.status(200).json({ status: "success", message: STATUS_CODES[200], data: ticket });
	} catch (err) {
		console.error(`Error getting ticket by id: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

export {
	getUserTickets,
	getUserTicketById,
	createUserTicket,
	getOrgAllTickets,
	getOrgTicketById,
	getAllTickets,
	getTicketById,
	cancelUserTicket,
	checkinTicket,
};
