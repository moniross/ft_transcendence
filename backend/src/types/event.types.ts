export type EventStatus =
	"draft" | "pending" | "approved" | "published" | "rejected" | "suspended" | "completed";

export interface Event {
	id: string;
	title: string;
	event_desc: string | null;
	cover_image: string | null;
	event_date: Date;
	event_location: string | null;
	event_capacity: number | null;
	price: string;
	is_published: boolean;
	event_status: EventStatus;
	rejection_reason: string | null;
	organizer_id: string;
	category_id: string | null;
	created_at: Date;
	updated_at: Date;
}

export interface EventWithDetails {
	id: string;
	title: string;
	event_desc: string | null;
	cover_image: string | null;
	event_date: Date;
	event_location: string | null;
	price: string;
	is_published: boolean;
	event_status?: EventStatus;
	organizer_id?: string;
	categorie_name: string | null;
	organizer_name: string;
	organizer_avatar: string | null;
	organizer_email: string;
}

export interface CreateEventParams {
	title: string;
	eventDesc?: string | null;
	coverImage?: string | null;
	eventDate: string;
	eventLocation: string;
	eventCapacity?: number | null;
	price?: number;
	isPublished?: boolean;
	categoryId?: string | null;
	organizerId: string;
}

export interface EventPayload {
	id: string;
	title: string;
	event_desc: string | null;
	cover_image: string | null;
	event_date: Date;
	event_location: string | null;
	event_capacity: number | null;
	price: { toString(): string };
	is_published: boolean;
	event_status: EventStatus;
	rejection_reason: string | null;
	organizer_id: string;
	category_id: string | null;
	created_at: Date;
	updated_at: Date;
	categories: { categorie_name: string } | null;
	users: { display_name: string; email: string };
}
