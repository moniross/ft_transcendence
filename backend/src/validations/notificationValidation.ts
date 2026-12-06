import z from "zod";
import { uuidSchema } from "./globalValidation.js";

export const NotificationQuerySchema = z.object({
	cursor: uuidSchema.optional(),
	limit: z.coerce.number().int().min(1).max(100).default(20),
	unreadOnly: z
		.enum(["true", "false"])
		.transform((value) => value === "true")
		.optional(),
	since: z.iso.datetime().optional(),
});

export const NotificationPayloadSchema = z.discriminatedUnion("action", [
	z.object({
		action: z.literal("ticket_booked"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("ticket_sold"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("ticket_cancelled"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("ticket_cancelled_by_attendee"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("ticket_used"),
		ticketId: uuidSchema,
	}),
	z.object({
		action: z.literal("checkout_expired"),
	}),
	z.object({
		action: z.literal("payment_needs_refund"),
	}),
	z.object({
		action: z.literal("account_deactivated"),
	}),
	z.object({
		action: z.literal("account_reactivated"),
	}),
	z.object({
		action: z.literal("event_created"),
		eventTitle: z.string(),
	}),
	z.object({
		action: z.literal("event_published"),
		eventTitle: z.string(),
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
	z.object({ action: z.literal("event_suspended"), eventTitle: z.string() }),
	z.object({ action: z.literal("event_restored"), eventTitle: z.string() }),
	z.object({ action: z.literal("event_deleted"), eventTitle: z.string() }),
	z.object({ action: z.literal("event_unpublished"), eventTitle: z.string() }),
	z.object({ action: z.literal("event_completed"), eventTitle: z.string() }),
	z.object({
		action: z.literal("event_updated"),
		eventTitle: z.string(),
		fields: z.array(z.string()).optional(),
	}),
	z.object({ action: z.literal("role_changed"), role: z.string() }),
	z.object({ action: z.literal("application_submitted") }),
	z.object({ action: z.literal("application_approved") }),
	z.object({ action: z.literal("application_rejected") }),
]);
