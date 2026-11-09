import type { RequestHandler, Request, Response } from "express";
import {
	fetchUserNotifications,
	readUserNotifications,
	readUserNotificationById,
} from "../services/notificationsService.js";
import { STATUS_CODES } from "node:http";
import { uuidSchema } from "../validations/globalValidation.js";
import { AppError } from "../utils/errors.js";

const getNotifications: RequestHandler = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const notifications = await fetchUserNotifications(userId);
		res.json({ status: "success", data: notifications });
	} catch (err) {
		console.error(`Error getting notifications: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};
const readNotifications: RequestHandler = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const notifications = await readUserNotifications(userId);
		res.json({ status: "success", data: notifications });
	} catch (err) {
		console.error(`Error reading notifications: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};
const readNotificationById: RequestHandler = async (req: Request, res: Response) => {
	try {
		const userId = req.user!.id;
		const notificationId = uuidSchema.safeParse(req.params.id).data;
		if (!notificationId) throw new AppError(400, "Invalid notification ID");
		const notifications = await readUserNotificationById(userId, notificationId);
		if (!notifications) throw new AppError(404, "Notification not found");
		res.json({ status: "success", data: notifications });
	} catch (err) {
		if (err instanceof AppError)
			return res.status(err.statusCode).json({ status: "error", message: err.message });
		console.error(`Error reading notification: ${err}`);
		res.status(500).json({ status: "error", message: STATUS_CODES[500] });
	}
};

export { getNotifications, readNotifications, readNotificationById };
