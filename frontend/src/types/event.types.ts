export type EventStatus =
	"draft" | "pending" | "approved" | "published" | "rejected" | "suspended" | "completed";

export type EventSort =
	"start_date:asc" | "start_date:desc" | "price:asc" | "price:desc" | "created_at:desc";

export interface Event {
	id: string;
	title: string;
	event_desc: string | null;
	cover_path: string | null;
	start_date: string;
	end_date: string;
	event_location: string | null;
	event_capacity?: number | null;
	remaining_tickets?: number | null;
	price: string;
	event_status?: EventStatus;
	rejection_reason?: string | null;
	organizer_id?: string;
	category_id?: string | null;
	created_at?: string;
	categories?: {
		id?: string;
		categorie_name: string;
	} | null;
	users: {
		display_name: string;
		avatar_path: string | null;
		email: string;
	};
}

export interface OrganizerEvent {
	id: string;
	title: string;
	event_desc: string | null;
	cover_path: string | null;
	start_date: string;
	end_date: string;
	event_location: string | null;
	event_capacity: number | null;
	remaining_tickets: number | null;
	price: string;
	event_status: EventStatus;
	rejection_reason: string | null;
	organizer_id: string;
	category_id: string | null;
	created_at: string;
	updated_at: string;
	categories?: {
		categorie_name: string;
	} | null;
}

export interface AdminEventDetail {
	id: string;
	title: string;
	event_desc: string | null;
	cover_path: string | null;
	start_date: string;
	end_date: string;
	event_location: string | null;
	event_capacity: number | null;
	remaining_tickets: number | null;
	price: string;
	event_status: EventStatus;
	rejection_reason: string | null;
	organizer_id: string;
	category_id: string | null;
	created_at: string;
	updated_at: string;
	categories?: {
		categorie_name: string;
	} | null;
	users: {
		id: string;
		display_name: string;
		avatar_path: string | null;
		email: string;
	};
}

export interface CreateEventInput {
	title: string;
	eventDesc?: string | null;
	coverPath?: string | null;
	startDate: string;
	endDate: string;
	eventLocation: string;
	eventCapacity?: number | null;
	price?: number;
	categoryId?: string | null;
}
interface EventFilters {
	q?: string;
	categoryId?: string;
	location?: string;
	isFree?: boolean;
	minPrice?: number;
	maxPrice?: number;
	from?: string;
	to?: string;
	upcoming?: boolean;
	sort?: EventSort;
}

interface EventQuery extends EventFilters {
	page?: number;
	limit?: number;
}

interface EventPageMeta {
	page: number;
	limit: number;
	totalPages: number;
	totalItems: number;
}

interface EventPage {
	events: Event[];
	meta: EventPageMeta;
}

export type { EventFilters, EventPage, EventPageMeta, EventQuery };
