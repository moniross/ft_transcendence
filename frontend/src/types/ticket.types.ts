export type TicketStatus = "active" | "used" | "cancelled";

export interface OrganizerTicket {
	id: string;
	user_id: string;
	event_id: string;
	first_name: string;
	last_name: string;
	email: string;
	phone_number: string | null;
	amount_paid: string | null;
	ticket_code: string;
	status: TicketStatus;
	checked_in_at: string | null;
	cancelled_at: string | null;
	created_at: string;
	updated_at: string;
	events?: { title: string };
}

export interface TicketEventSummary {
	id: string;
	title: string;
	event_location: string | null;
}

export interface UserTicket extends OrganizerTicket {
	events: TicketEventSummary;
	canCancel: boolean;
}

export interface TicketPageMeta {
	page: number;
	limit: number;
	totalPages: number;
	totalItems: number;
	soldItems?: number;
}

export interface UserTicketsPage {
	tickets: UserTicket[];
	meta: TicketPageMeta;
}

export interface OrganizerTicketsPage {
	tickets: OrganizerTicket[];
	meta?: TicketPageMeta;
}
