import z from "zod";
import { uuidSchema } from "./globalValidation.js";

export const NotificationQuerySchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(20),
	unreadOnly: z
		.enum(["true", "false"])
		.transform((value) => value === "true")
		.optional(),
});

export const NotificationPayloadSchema = z.discriminatedUnion("action", [
	z.object({
		action: z.literal("ticket_booked"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("ticket_cancelled"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("ticket_used"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("event_approved"),
	}),
	z.object({
		action: z.literal("event_rejected"),
		rejectionReason: z.string().trim().min(5).max(500),
	}),
	z.object({
		action: z.literal("event_submitted"),
	}),
	z.object({
		action: z.literal("event_awaiting"),
	}),
	z.object({
		action: z.literal("event_reminder"),
	}),
]);
