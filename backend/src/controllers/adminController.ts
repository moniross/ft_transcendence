import {
	adminFetchAllUsers,
	adminFetchUserById,
	updateUserRole,
	updateUserStatus,
	adminFetchAllEvents,
	adminFetchEventById,
	adminApproveEventById,
	adminRejectEventById,
	adminSuspendEventById,
	adminRestoreEventById,
	adminDeleteById,
} from "../services/adminService.js";
import { uuidSchema } from "../validations/globalValidation.js";
import {
	UserQuerySchema,
	roleSchema,
	statusSchema,
	EventQuerySchema,
	rejectEventSchema,
} from "../validations/adminValidation.js";
import type { Request, Response } from "express";

// Admin User Management and Moderation
async function adminGetUsers(req: Request, res: Response) {
	try {
		const parsed = UserQuerySchema.safeParse(req.query);
		if (!parsed.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsed.error.issues[0].message });
		}
		const { users, totalUsers } = await adminFetchAllUsers(parsed.data);
		const totalPages = Math.ceil(totalUsers / parsed.data.limit);
		res.status(200).json({
			status: "success",
			data: {
				users,
				pagination: {
					currentPage: parsed.data.page,
					limit: parsed.data.limit,
					totalUsers,
					totalPages,
				},
			},
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function adminGetUser(req: Request, res: Response) {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const user = await adminFetchUserById(parsed.data);
		if (!user) {
			return res.status(404).json({ status: "error", message: "user not found" });
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function changeUserRole(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const parsedBody = roleSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsedBody.error.issues[0].message });
		}
		const user = await updateUserRole(parsedId.data, parsedBody.data.role);
		if (!user) {
			return res.status(404).json({ status: "error", message: "user not found" });
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function changeUserStatus(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const parsedBody = statusSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsedBody.error.issues[0].message });
		}
		if (req.user!.id.toLowerCase() === parsedId.data.toLowerCase()) {
			return res
				.status(400)
				.json({ status: "error", message: "Admin cannot change their own status" });
		}
		const user = await updateUserStatus(parsedId.data, parsedBody.data.isActive);
		if (!user) {
			return res.status(404).json({ status: "error", message: "user not found" });
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

// Admin Event Management and Moderation

async function adminGetEvents(req: Request, res: Response) {
	try {
		const parsed = EventQuerySchema.safeParse(req.query);
		if (!parsed.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsed.error.issues[0].message });
		}
		const { events, totalEvents } = await adminFetchAllEvents(parsed.data);
		const totalPages = Math.ceil(totalEvents / parsed.data.limit);
		res.status(200).json({
			status: "success",
			data: {
				events,
				pagination: {
					currentPage: parsed.data.page,
					limit: parsed.data.limit,
					totalEvents,
					totalPages,
				},
			},
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function adminGetEvent(req: Request, res: Response) {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id" });
		}
		const event = await adminFetchEventById(parsed.data);
		if (!event) {
			return res.status(404).json({ status: "error", message: "event not found" });
		}
		res.status(200).json({ status: "success", data: event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function adminApproveEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id" });
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({ status: "error", message: "event not found" });
		}
		if (event.event_status !== "pending") {
			return res.status(400).json({
				status: "error",
				message: "Event must be in pending status to be approved",
				data: event,
			});
		}
		const updated_event = await adminApproveEventById(parsedId.data);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				message: "Event status was modified concurrently and is no longer pending",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function adminRejectEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id" });
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({ status: "error", message: "event not found" });
		}
		if (event.event_status !== "pending") {
			return res.status(400).json({
				status: "error",
				message: "Event must be in pending status to be rejected",
				data: event,
			});
		}
		const parsedBody = rejectEventSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res
				.status(400)
				.json({ status: "error", message: parsedBody.error.issues[0].message });
		}
		const updated_event = await adminRejectEventById(parsedId.data, parsedBody.data.reason);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				message: "Event status was modified concurrently and is no longer pending",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function adminSuspendEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id" });
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({ status: "error", message: "event not found" });
		}
		if (event.event_status !== "approved" && event.event_status !== "published") {
			return res.status(400).json({
				status: "error",
				message: "Event must be in approved or published status to be suspended",
				data: event,
			});
		}
		const updated_event = await adminSuspendEventById(parsedId.data);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				message: "Event status was modified concurrently and cannot be suspended",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function adminRestoreEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id" });
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({ status: "error", message: "event not found" });
		}
		if (event.event_status !== "suspended" && event.event_status !== "rejected") {
			return res.status(400).json({
				status: "error",
				message: "Event must be in suspended or rejected status to be restored",
				data: event,
			});
		}
		const updated_event = await adminRestoreEventById(parsedId.data);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				message: "Event status was modified concurrently and cannot be restored",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function adminDeleteEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id" });
		}
		const event = await adminDeleteById(parsedId.data);
		if (!event) {
			return res.status(404).json({ status: "error", message: "event not found" });
		}
		res.status(200).json({ status: "success", message: "Event deleted successfully by admin" });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

export {
	adminGetUsers,
	adminGetUser,
	changeUserRole,
	changeUserStatus,
	adminGetEvents,
	adminGetEvent,
	adminApproveEvent,
	adminRejectEvent,
	adminSuspendEvent,
	adminRestoreEvent,
	adminDeleteEvent,
};
