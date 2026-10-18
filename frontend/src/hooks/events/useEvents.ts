import { useEffect, useState } from "react";
import { fetchEvents } from "@/services/eventService";
import { isAxiosError } from "axios";
import type { Event, ApiErrorResponse } from "@/types";

export const useEvents = () => {
	const [events, setEvents] = useState<Event[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let active = true;

		const loadEvents = async () => {
			try {
				const data = await fetchEvents();
				if (active) setEvents(data);
			} catch (error) {
				if (!active) return;
				let message = "Failed to load events.";
				if (isAxiosError<ApiErrorResponse>(error)) {
					message = error.response?.data?.message ?? message;
				}

				setError(message);
			}
			if (active) setLoading(false);
		};

		loadEvents();

		return () => {
			active = false;
		};
	}, []);

	return { events, loading, error };
};

export default useEvents;
