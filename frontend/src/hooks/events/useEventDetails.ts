import { useEffect, useState } from "react";
import { fetchEventById } from "@/services/eventService";
import { isAxiosError } from "axios";
import type { Event, ApiErrorResponse } from "@/types";

export const useEventDetails = (id: string | undefined) => {
	const [event, setEvent] = useState<Event | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [loadedId, setLoadedId] = useState<string | null>(null);

	useEffect(() => {
		if (!id) return;
		let active = true;

		const loadEvent = async () => {
			try {
				const data = await fetchEventById(id);

				if (active) {
					setEvent(data);
					setError(null);
				}
			} catch (error) {
				if (!active) return;
				let message = "Failed to load event.";
				if (isAxiosError<ApiErrorResponse>(error)) {
					message = error.response?.data?.message ?? message;
				}

				setEvent(null);
				setError(message);
			}

			if (active) {
				setLoadedId(id);
				setLoading(false);
			}
		};

		loadEvent();

		return () => {
			active = false;
		};
	}, [id]);

	if (!id) {
		return { event: null, loading: false, error: "Missing event ID." };
	}

	if (loadedId !== id) {
		return { event: null, loading: true, error: null };
	}

	return { event, loading, error };
};

export default useEventDetails;
