import {
	fetchAllEvents,
	fetchEventsByOrganizer,
	fetchEventById,
	createEventRecord,
	updateEventRecord,
	deleteEventRecord,
	submitEventRecord,
	publishEventRecord,
	unpublishEventRecord,
	cleanupUnusedCover,
} from "../services/eventService.js";
import {
	createEventSchema,
	updateEventSchema,
	eventQuerySchema,
	organizerEventsQuerySchema,
} from "../validations/eventValidation.js";
import { stripBlankQueryParams, uuidSchema } from "../validations/globalValidation.js";
import type { Request, Response } from "express";
import { AppError } from "../utils/errors.js";
import { prepareImage, saveImage } from "../utils/image.js";
import { optionalPaginationMeta } from "../utils/pagination.js";

async function getEvents(req: Request, res: Response) {
	try {
		const parsed = eventQuerySchema.safeParse(
			stripBlankQueryParams(req.query as Record<string, unknown>),
		);
		if (!parsed.success) {
			throw new AppError(400, parsed.error.issues[0].message, "VALIDATION_ERROR");
		}

		const { events, pageCount, totalCount } = await fetchAllEvents(parsed.data);

		res.status(200).json({
			status: "success",
			data: events,
			meta: {
				page: parsed.data.page,
				limit: parsed.data.limit,
				totalPages: pageCount,
				totalItems: totalCount,
			},
		});
	} catch (err: unknown) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				...(err.code && { code: err.code }),
				message: err.message,
			});
		}
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function getOrganizerEvents(req: Request, res: Response) {
	try {
		const parsed = organizerEventsQuerySchema.safeParse(
			stripBlankQueryParams(req.query as Record<string, unknown>),
		);
		if (!parsed.success) {
			throw new AppError(400, parsed.error.issues[0].message, "VALIDATION_ERROR");
		}
		const { events, totalCount } = await fetchEventsByOrganizer(req.user!.id, parsed.data);
		res.status(200).json({
			status: "success",
			data: events,
			...optionalPaginationMeta(parsed.data, totalCount),
		});
	} catch (err: unknown) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				...(err.code && { code: err.code }),
				message: err.message,
			});
		}
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function getEvent(req: Request, res: Response) {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res
				.status(400)
				.json({ status: "error", code: "INVALID_EVENT_ID", message: "Invalid event id" });
		}
		const event = await fetchEventById(parsed.data);
		if (!event) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		const isPublic = event.event_status === "published";
		const isOwner = req.user && req.user.id === event.organizer_id;
		const isAdmin = req.user?.role === "ADMIN";

		if (!isPublic && !isOwner && !isAdmin) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		res.status(200).json({ status: "success", data: event });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function createEvent(req: Request, res: Response) {
	try {
		const parsedData = createEventSchema.safeParse(req.body);
		if (!parsedData.success) {
			await cleanupUnusedCover(req.body?.coverPath);
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsedData.error.issues[0].message,
			});
		}
		const eventData = { ...parsedData.data, organizerId: req.user!.id };
		const newEvent = await createEventRecord(eventData);
		res.status(201).json({ status: "success", data: newEvent });
	} catch (err: unknown) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				...(err.code && { code: err.code }),
				message: err.message,
			});
		}
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function updateEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res
				.status(400)
				.json({ status: "error", code: "INVALID_EVENT_ID", message: "Invalid event id" });
		}
		const event = await fetchEventById(parsedId.data);
		if (!event) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		if (req.user!.id !== event.organizer_id && req.user!.role !== "ADMIN") {
			return res.status(403).json({
				status: "error",
				code: "EVENT_FORBIDDEN",
				message: "You are not authorized to modify this event",
			});
		}
		if (
			req.user!.role !== "ADMIN" &&
			event.event_status !== "draft" &&
			event.event_status !== "rejected"
		) {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message:
					"Cannot edit event. Only events in draft or rejected status can be modified.",
				data: event,
			});
		}
		const parsedData = updateEventSchema.safeParse(req.body);
		if (!parsedData.success) {
			await cleanupUnusedCover(req.body?.coverPath);
			return res.status(400).json({
				status: "error",
				code: "VALIDATION_ERROR",
				message: parsedData.error.issues[0].message,
			});
		}
		if (Object.keys(parsedData.data).length === 0) {
			return res.status(400).json({
				status: "error",
				code: "EMPTY_EVENT_UPDATE",
				message: "No data provided to update",
			});
		}
		const toMinutes = (value: string | Date) => Math.floor(new Date(value).getTime() / 60000);
		const isPastDateChange = (next: string | undefined, current: Date) =>
			next !== undefined &&
			new Date(next) <= new Date() &&
			toMinutes(next) !== toMinutes(current);
		if (
			isPastDateChange(parsedData.data.startDate, event.start_date) ||
			isPastDateChange(parsedData.data.endDate, event.end_date)
		) {
			return res.status(400).json({
				status: "error",
				code: "EVENT_DATE_IN_PAST",
				message: "Event dates can only be moved to the future",
			});
		}
		const start = new Date(parsedData.data.startDate || event.start_date);
		const end = new Date(parsedData.data.endDate || event.end_date);
		if (end <= start) {
			await cleanupUnusedCover(parsedData.data.coverPath);
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_DATES",
				message: "End date must be after start date",
			});
		}
		const newEvent = await updateEventRecord(parsedId.data, parsedData.data, req.user!.id);
		res.status(200).json({ status: "success", data: newEvent });
	} catch (err: unknown) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				...(err.code && { code: err.code }),
				message: err.message,
			});
		}
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function deleteEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res
				.status(400)
				.json({ status: "error", code: "INVALID_EVENT_ID", message: "Invalid event id" });
		}
		const event = await fetchEventById(parsedId.data);
		if (!event) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		if (req.user!.id !== event.organizer_id && req.user!.role !== "ADMIN") {
			return res.status(403).json({
				status: "error",
				code: "EVENT_FORBIDDEN",
				message: "You are not authorized to modify this event",
			});
		}
		const deletedEvent = await deleteEventRecord(parsedId.data, req.user!.id);
		if (!deletedEvent) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		if (deletedEvent === "INVALID_STATUS") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message:
					"Only draft, rejected, suspended, or completed events can be deleted. Unpublish or suspend live events first.",
			});
		}
		res.status(200).json({
			status: "success",
			message: "Event deleted successfully",
			data: deletedEvent,
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function submitEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res
				.status(400)
				.json({ status: "error", code: "INVALID_EVENT_ID", message: "Invalid event id" });
		}
		const event = await fetchEventById(parsedId.data);
		if (!event) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		if (req.user!.id !== event.organizer_id && req.user!.role !== "ADMIN") {
			return res.status(403).json({
				status: "error",
				code: "EVENT_FORBIDDEN",
				message: "You are not authorized to submit this event",
			});
		}
		if (event.event_status !== "draft" && event.event_status !== "rejected") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message: "Event must be in draft or rejected status to be submitted",
				data: event,
			});
		}
		const updatedEvent = await submitEventRecord(parsedId.data, req.user!.id);
		if (!updatedEvent) {
			return res.status(409).json({
				status: "error",
				code: "EVENT_STATUS_CONFLICT",
				message: "Event status was modified concurrently and cannot be submitted",
			});
		}
		res.status(200).json({
			status: "success",
			message: "Event submitted successfully",
			data: updatedEvent,
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function publishEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res
				.status(400)
				.json({ status: "error", code: "INVALID_EVENT_ID", message: "Invalid event id" });
		}
		const event = await fetchEventById(parsedId.data);
		if (!event) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		if (req.user!.id !== event.organizer_id && req.user!.role !== "ADMIN") {
			return res.status(403).json({
				status: "error",
				code: "EVENT_FORBIDDEN",
				message: "You are not authorized to publish this event",
			});
		}
		if (event.event_status !== "approved") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message: "Event must be in approved status to be published!",
				data: event,
			});
		}
		const updatedEvent = await publishEventRecord(parsedId.data, req.user!.id);
		if (!updatedEvent) {
			return res.status(409).json({
				status: "error",
				code: "EVENT_STATUS_CONFLICT",
				message: "Event status was modified concurrently and cannot be published",
			});
		}
		res.status(200).json({
			status: "success",
			message: "Event published successfully",
			data: updatedEvent,
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function unpublishEvent(req: Request, res: Response) {
	try {
		const parsedId = uuidSchema.safeParse(req.params.id);
		if (!parsedId.success) {
			return res
				.status(400)
				.json({ status: "error", code: "INVALID_EVENT_ID", message: "Invalid event id" });
		}
		const event = await fetchEventById(parsedId.data);
		if (!event) {
			return res
				.status(404)
				.json({ status: "error", code: "EVENT_NOT_FOUND", message: "Event not found" });
		}
		if (req.user!.id !== event.organizer_id && req.user!.role !== "ADMIN") {
			return res.status(403).json({
				status: "error",
				code: "EVENT_FORBIDDEN",
				message: "You are not authorized to unpublish this event",
			});
		}

		if (event.event_status !== "published") {
			return res.status(400).json({
				status: "error",
				code: "INVALID_EVENT_STATUS",
				message: "Event must be in published status to be unpublished",
				data: event,
			});
		}
		const updatedEvent = await unpublishEventRecord(parsedId.data, req.user!.id);
		if (!updatedEvent) {
			return res.status(409).json({
				status: "error",
				code: "EVENT_STATUS_CONFLICT",
				message: "Event status was modified concurrently and cannot be unpublished",
			});
		}
		res.status(200).json({
			status: "success",
			message: "Event unpublished successfully",
			data: updatedEvent,
		});
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function uploadCover(req: Request, res: Response) {
	try {
		const processedBuffer = await prepareImage(req.file!.buffer, "cover");
		const imageUrl = await saveImage(processedBuffer, "cover");

		res.status(200).json({
			status: "success",
			data: { url: imageUrl },
		});
	} catch (err: unknown) {
		if (err instanceof AppError) {
			return res.status(err.statusCode).json({
				status: "error",
				code: err.code ?? "IMAGE_UPLOAD_FAILED",
				message: err.message,
			});
		}
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "IMAGE_UPLOAD_FAILED",
			message: "Failed to upload image",
		});
	}
}

export {
	getEvents,
	getOrganizerEvents,
	getEvent,
	createEvent,
	updateEvent,
	deleteEvent,
	submitEvent,
	publishEvent,
	unpublishEvent,
	uploadCover,
};
