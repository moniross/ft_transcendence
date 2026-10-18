import api from "./api";
import type { Event, ApiSuccessResponse } from "@/types";

type EventResponse = ApiSuccessResponse<Event>;

const fetchEventById = async (id: string): Promise<Event> => {
	const response = await api.get<EventResponse>(`/api/events/${id}`);

	return response.data.data;
};

type EventsResponse = ApiSuccessResponse<Event[]>;

const fetchEvents = async (): Promise<Event[]> => {
	const response = await api.get<EventsResponse>("/api/events");

	return response.data.data;
};

export { fetchEventById, fetchEvents };
