import { type Request, type Response } from "express";
import { STATUS_CODES } from "http";
import { createCheckoutSession } from "../services/checkoutService.js";
import { ticketPurchaseForm } from "../validations/ticketValidation.js";
import { AppError } from "../utils/errors.js";
import { activateTicketForSession } from "../services/checkoutFulfilmentService.js";

const createCheckout = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const parsed = ticketPurchaseForm.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}

		const { url, sessionId, resumed } = await createCheckoutSession(userId, parsed.data);
		res.status(resumed ? 200 : 201).json({ status: "success", data: { url, sessionId } });
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({ status: "error", message: err.message });
		}
		console.error(`Error creating checkout session: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

const getCheckoutStatus = async (req: Request, res: Response) => {
	try {
		const sessionId = req.params.sessionId;
		if (typeof sessionId !== "string" || sessionId.length === 0) {
			return res.status(400).json({ status: "error", message: STATUS_CODES[400] });
		}
		const ticket = await activateTicketForSession(sessionId, req.user!.id);
		return res.status(200).json({ status: "success", data: ticket });
	} catch (err) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({ status: "error", message: err.message });
		}
		console.error(`Error retrieving checkout status: ${err}`);
		return res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

export { createCheckout, getCheckoutStatus };
