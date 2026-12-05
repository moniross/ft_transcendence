import type {
	ApiSuccessResponse,
	Event,
	EventPage,
	EventPageMeta,
	EventQuery,
	OrganizerEvent,
	CreateEventInput,
} from "@/types";

import { createUploadProgressHandler, type UploadProgressCallback } from "@/utils/uploadProgress";

import api from "./api";

type EventResponse = ApiSuccessResponse<Event>;
type EventPageResponse = ApiSuccessResponse<Event[]> & { meta?: EventPageMeta };

const defaultMeta: EventPageMeta = {
	page: 1,
	limit: 12,
	totalPages: 0,
	totalItems: 0,
};

const createEvent = async (data: CreateEventInput): Promise<Event> => {
	const response = await api.post<EventResponse>("/api/events", data);
	return response.data.data;
};

const updateEvent = async (
	id: string,
	data: Partial<CreateEventInput>,
): Promise<Pick<Event, "id">> => {
	const response = await api.put<EventResponse>(`/api/events/${id}`, data);
	return response.data.data;
};

const fetchEventById = async (id: string): Promise<Event> => {
	const response = await api.get<EventResponse>(`/api/events/${id}`);
	return response.data.data;
};

const fetchEventPage = async (query: EventQuery = {}, signal?: AbortSignal): Promise<EventPage> => {
	const response = await api.get<EventPageResponse>("/api/events", { params: query, signal });

	return {
		events: response.data.data,
		meta: response.data.meta ?? defaultMeta,
	};
};

const fetchEvents = async (): Promise<Event[]> => {
	const { events } = await fetchEventPage({ limit: 50, sort: "created_at:desc" });

	return events;
};

type organizerEventsResponse = ApiSuccessResponse<OrganizerEvent[]>;

const fetchOrganizerEvents = async (): Promise<OrganizerEvent[]> => {
	const response = await api.get<organizerEventsResponse>("/api/events/organizer");
	return response.data.data;
};

const submitEvent = async (id: string): Promise<Event> => {
	const response = await api.patch<EventResponse>(`/api/events/${id}/submit`);
	return response.data.data;
};

const PublishEvent = async (id: string): Promise<Event> => {
	const response = await api.patch<EventResponse>(`/api/events/${id}/publish`);
	return response.data.data;
};

const UnpublishEvent = async (id: string): Promise<Event> => {
	const response = await api.patch<EventResponse>(`/api/events/${id}/unpublish`);
	return response.data.data;
};

const deleteEvent = async (id: string): Promise<void> => {
	await api.delete(`/api/events/${id}`);
};

const uploadEventCover = async (
	file: File,
	onProgress?: UploadProgressCallback,
): Promise<string> => {
	const formData = new FormData();
	formData.append("image", file);

	const response = await api.post<ApiSuccessResponse<{ url: string }>>(
		"/api/events/upload-cover",
		formData,
		{
			onUploadProgress: createUploadProgressHandler(onProgress),
		},
	);
	return response.data.data.url;
};

export {
	createEvent,
	fetchEventById,
	fetchEventPage,
	fetchEvents,
	fetchOrganizerEvents,
	submitEvent,
	PublishEvent,
	UnpublishEvent,
	deleteEvent,
	uploadEventCover,
	updateEvent,
};
