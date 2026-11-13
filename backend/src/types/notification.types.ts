import { NotificationQuerySchema } from "../validations/notificationValidation.js";
import { z } from "zod";

export type NotificationAction =
	"ticket_booked" | "ticket_cancelled" | "ticket_used" | "event_approved" | "event_rejected";

export interface NotificationPayload {
	action: NotificationAction;
	eventId: string;
	ticketId?: string;
	userId: string;
	rejectionReason?: string;
}

export type NotificationQuery = z.infer<typeof NotificationQuerySchema>;
