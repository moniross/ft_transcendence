import type { eventQuerySchema } from "../validations/eventValidation.js";
import { z } from "zod";

export type EventStatus =
	"draft" | "pending" | "approved" | "published" | "rejected" | "suspended" | "completed";

export interface Event {
	id: string;
	title: string;
	event_desc: string | null;
	cover_path: string | null;
	start_date: Date;
	end_date: Date;
	event_location: string | null;
	event_capacity: number | null;
	remaining_tickets: number | null;
	price: string;
	event_status: EventStatus;
	rejection_reason: string | null;
	organizer_id: string;
	category_id: string | null;
	created_at: Date;
	updated_at: Date;
}

export interface EventCategorySummary {
	id: string;
	categorie_name: string;
}

export interface EventWithDetails {
	id: string;
	title: string;
	event_desc: string | null;
	cover_path: string | null;
	start_date: Date;
	end_date: Date;
	event_location: string | null;
	event_capacity: number | null;
	remaining_tickets: number | null;
	price: string;
	event_status?: EventStatus;
	rejection_reason: string | null;
	organizer_id?: string;
	category_id?: string | null;
	created_at: Date;
	categories?: EventCategorySummary | null;
	users: {
		display_name: string;
		avatar_path: string | null;
		email: string;
	};
}

export interface CreateEventParams {
	title: string;
	eventDesc?: string | null;
	coverPath?: string | null;
	startDate: string;
	endDate: string;
	eventLocation: string;
	eventCapacity?: number | null;
	price?: number;
	categoryId?: string | null;
	organizerId: string;
}

export interface OrganizerEvent extends Event {
	categories?: {
		categorie_name: string;
	} | null;
}

export type EventQueryInput = z.infer<typeof eventQuerySchema>;
