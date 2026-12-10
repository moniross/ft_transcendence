import type { HealthReport, SystemStatus } from "../types/health.types.js";
import {
	checkPostgres,
	checkFrontend,
	checkBackend,
	appVersion,
	appName,
} from "./healthController.js";
import { fetchAllServicesMonitoring } from "../services/monitoringService.js";
import {
	adminFetchAllUsers,
	adminFetchUserById,
	updateUserRole,
	updateUserStatus,
	adminDeleteUserById,
	adminFetchAllEvents,
	adminFetchEventById,
	adminApproveEventById,
	adminRejectEventById,
	adminSuspendEventById,
	adminRestoreEventById,
	adminDeleteById,
	fetchOverview,
	fetchActivity,
	fetchEvents,
	adminFetchOrganizerApplications,
	adminApproveOrganizerApplication,
	adminRejectOrganizerApplication,
} from "../services/adminService.js";
import { stripBlankQueryParams, uuidSchema } from "../validations/globalValidation.js";
import {
	UserQuerySchema,
	roleSchema,
	statusSchema,
	EventQuerySchema,
	OrganizerApplicationQuerySchema,
	rejectEventSchema,
	rangeSchema,
} from "../validations/adminValidation.js";
import type { Request, Response } from "express";
import { optionalPaginationMeta } from "../utils/pagination.js";

async function adminGetUsers(req: Request, res: Response) {
	try {
		const parsed = UserQuerySchema.safeParse(
			stripBlankQueryParams(req.query as Record<string, unknown>),
		);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsed.error.issues[0].message,
			});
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
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminGetUser(req: Request, res: Response) {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_USER_ID",
				message: "Invalid user id",
			});
		}
		const user = await adminFetchUserById(parsed.data);
		if (!user) {
			return res.status(404).json({
				status: "error",
				code: "USER_NOT_FOUND",
				message: "user not found",
			});
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function changeUserRole(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_USER_ID",
				message: "Invalid user id",
			});
		}
		const parsedBody = roleSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsedBody.error.issues[0].message,
			});
		}
		const user = await updateUserRole(parsedId.data, parsedBody.data.role);
		if (!user) {
			return res.status(404).json({
				status: "error",
				code: "USER_NOT_FOUND",
				message: "user not found",
			});
		}
		if (user === "ADMIN_PROTECTED") {
			return res.status(403).json({
				status: "error",
				code: "ADMIN_PROTECTED",
				message: "Cannot change the role of an admin account",
			});
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function changeUserStatus(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_USER_ID",
				message: "Invalid user id",
			});
		}
		const parsedBody = statusSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsedBody.error.issues[0].message,
			});
		}
		if (req.user!.id.toLowerCase() === parsedId.data.toLowerCase()) {
			return res.status(400).json({
				status: "error",
				code: "ADMIN_SELF_STATUS",
				message: "Admin cannot change their own status",
			});
		}
		const user = await updateUserStatus(parsedId.data, parsedBody.data.isActive);
		if (!user) {
			return res.status(404).json({
				status: "error",
				code: "USER_NOT_FOUND",
				message: "user not found",
			});
		}
		if (user === "ADMIN_PROTECTED") {
			return res.status(403).json({
				status: "error",
				code: "ADMIN_PROTECTED",
				message: "Cannot ban or deactivate another admin account",
			});
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminDeleteUser(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_USER_ID",
				message: "Invalid user id",
			});
		}
		if (req.user!.id.toLowerCase() === parsedId.data.toLowerCase()) {
			return res.status(400).json({
				status: "error",
				code: "ADMIN_SELF_DELETE",
				message: "Admin cannot delete their own account",
			});
		}
		const user = await adminDeleteUserById(parsedId.data, req.user!.id);
		if (!user) {
			return res.status(404).json({
				status: "error",
				code: "USER_NOT_FOUND",
				message: "user not found",
			});
		}
		if (user === "ADMIN_PROTECTED") {
			return res.status(403).json({
				status: "error",
				code: "ADMIN_PROTECTED",
				message: "Cannot delete another admin account",
			});
		}
		res.status(200).json({
			status: "success",
			message: "User deleted successfully",
			data: user,
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminGetEvents(req: Request, res: Response) {
	try {
		const parsed = EventQuerySchema.safeParse(
			stripBlankQueryParams(req.query as Record<string, unknown>),
		);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsed.error.issues[0].message,
			});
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
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminApproveEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_ID",
				message: "Invalid event id",
			});
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({
				status: "error",
				code: "EVENT_NOT_FOUND",
				message: "event not found",
			});
		}
		if (event.event_status !== "pending") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message: "Event must be in pending status to be approved",
				data: event,
			});
		}
		const updated_event = await adminApproveEventById(parsedId.data, req.user!.id);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				code: "EVENT_STATUS_CONFLICT",
				message: "Event status was modified concurrently and is no longer pending",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminRejectEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_ID",
				message: "Invalid event id",
			});
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({
				status: "error",
				code: "EVENT_NOT_FOUND",
				message: "event not found",
			});
		}
		if (event.event_status !== "pending") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message: "Event must be in pending status to be rejected",
				data: event,
			});
		}
		const parsedBody = rejectEventSchema.safeParse(req.body);
		if (!parsedBody.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsedBody.error.issues[0].message,
			});
		}
		const updated_event = await adminRejectEventById(
			parsedId.data,
			parsedBody.data.reason,
			req.user!.id,
		);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				code: "EVENT_STATUS_CONFLICT",
				message: "Event status was modified concurrently and is no longer pending",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminSuspendEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_ID",
				message: "Invalid event id",
			});
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({
				status: "error",
				code: "EVENT_NOT_FOUND",
				message: "event not found",
			});
		}
		if (event.event_status !== "approved" && event.event_status !== "published") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message: "Event must be in approved or published status to be suspended",
				data: event,
			});
		}
		const updated_event = await adminSuspendEventById(parsedId.data, req.user!.id);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				code: "EVENT_STATUS_CONFLICT",
				message: "Event status was modified concurrently and cannot be suspended",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminRestoreEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_ID",
				message: "Invalid event id",
			});
		}
		const event = await adminFetchEventById(parsedId.data);
		if (!event) {
			return res.status(404).json({
				status: "error",
				code: "EVENT_NOT_FOUND",
				message: "event not found",
			});
		}
		if (event.event_status !== "suspended") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message: "Event must be in suspended status to be restored",
				data: event,
			});
		}
		const updated_event = await adminRestoreEventById(parsedId.data, req.user!.id);
		if (!updated_event) {
			return res.status(409).json({
				status: "error",
				code: "EVENT_STATUS_CONFLICT",
				message: "Event status was modified concurrently and cannot be restored",
			});
		}
		res.status(200).json({ status: "success", data: updated_event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminDeleteEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_ID",
				message: "Invalid event id",
			});
		}
		const event = await adminDeleteById(parsedId.data, req.user!.id);
		if (!event) {
			return res.status(404).json({
				status: "error",
				code: "EVENT_NOT_FOUND",
				message: "event not found",
			});
		}
		if (event === "INVALID_STATUS") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message:
					"Only draft, rejected, suspended, or completed events can be deleted. Suspend live events first.",
			});
		}
		res.status(200).json({ status: "success", message: "Event deleted successfully by admin" });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminGetStatus(req: Request, res: Response): Promise<void> {
	const now = new Date();
	const [backendStatus, frontendStatus, postgreStatus, monitoring] = await Promise.all([
		checkBackend(),
		checkFrontend(),
		checkPostgres(),
		fetchAllServicesMonitoring(now),
	]);

	let overallStatus: SystemStatus;
	if (postgreStatus.status === "down") {
		overallStatus = "unhealthy";
	} else if (frontendStatus.status === "down") {
		overallStatus = "degraded";
	} else {
		overallStatus = "healthy";
	}

	const report: HealthReport = {
		status: overallStatus,
		version: appVersion,
		name: appName,
		dependencies: {
			backend: {
				...backendStatus,
				...monitoring.backend,
			},
			frontend: {
				...frontendStatus,
				...monitoring.frontend,
			},
			postgresql: {
				...postgreStatus,
				...monitoring.postgresql,
			},
		},
		timestamp: now.toISOString(),
	};

	res.status(overallStatus === "unhealthy" ? 503 : 200).json(report);
}

async function adminDashboard(req: Request, res: Response): Promise<void> {
	const parsedRange = rangeSchema.safeParse(req.query.range);
	if (!parsedRange.success) {
		res.status(400).json({
			status: "error",
			code: "INVALID_ACTIVITY_RANGE",
			message: "invalid Activity range. Use 7d, 30d or 90d",
		});
		return;
	}

	try {
		const [overview, platformActivity, recentEvents] = await Promise.all([
			fetchOverview(),
			fetchActivity(parsedRange.data),
			fetchEvents(),
		]);

		res.status(200).json({
			status: "success",
			data: {
				overview,
				platformActivity,
				recentEvents,
			},
		});
	} catch (error) {
		console.error(error);

		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminGetOrganizerApplications(req: Request, res: Response) {
	try {
		const parsed = OrganizerApplicationQuerySchema.safeParse(
			stripBlankQueryParams(req.query as Record<string, unknown>),
		);
		if (!parsed.success) {
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsed.error.issues[0].message,
			});
		}
		const { applications, totalCount } = await adminFetchOrganizerApplications(parsed.data);
		res.status(200).json({
			status: "success",
			data: applications,
			...optionalPaginationMeta(parsed.data, totalCount),
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminApproveApplication(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_APPLICATION_ID",
				message: "Invalid application id",
			});
		}

		const result = await adminApproveOrganizerApplication(parsedId.data);
		if (!result) {
			return res.status(404).json({
				status: "error",
				code: "APPLICATION_NOT_FOUND",
				message: "application not found",
			});
		}
		if (result === "NOT_PENDING") {
			return res.status(400).json({
				status: "error",
				code: "APPLICATION_NOT_PENDING",
				message: "Application must be in pending status to be approved",
			});
		}

		res.status(200).json({ status: "success", data: result });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

async function adminRejectApplication(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_APPLICATION_ID",
				message: "Invalid application id",
			});
		}

		const result = await adminRejectOrganizerApplication(parsedId.data);
		if (!result) {
			return res.status(404).json({
				status: "error",
				code: "APPLICATION_NOT_FOUND",
				message: "application not found",
			});
		}
		if (result === "NOT_PENDING") {
			return res.status(400).json({
				status: "error",
				code: "APPLICATION_NOT_PENDING",
				message: "Application must be in pending status to be rejected",
			});
		}

		res.status(200).json({ status: "success", data: result });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "internal server error",
		});
	}
}

export {
	adminGetUsers,
	adminGetUser,
	changeUserRole,
	changeUserStatus,
	adminDeleteUser,
	adminGetEvents,
	adminApproveEvent,
	adminRejectEvent,
	adminSuspendEvent,
	adminRestoreEvent,
	adminDeleteEvent,
	adminGetStatus,
	adminDashboard,
	adminGetOrganizerApplications,
	adminApproveApplication,
	adminRejectApplication,
};
