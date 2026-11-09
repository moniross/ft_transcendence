export type NotificationAction =
	"ticket_booked" | "ticket_cancelled" | "ticket_used" | "event_approved" | "event_rejected";

export interface NotificationPayload {
	action: NotificationAction;
	eventId: string;
	ticketId?: string;
	userId: string;
	rejectionReason?: string;
}
