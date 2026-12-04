import type { TicketStatus } from "./ticket.types";

export interface CheckoutSessionData {
	url: string;
	sessionId: string;
}

export interface PurchasedTicket {
	id: string;
	event_id: string;
	ticket_code: string;
	status: TicketStatus;
}
