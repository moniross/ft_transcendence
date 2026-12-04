import { useQuery } from "@tanstack/react-query";

import i18n from "@/i18n";
import { fetchEvents } from "@/services/eventService";
import { getApiErrorMessage } from "@/utils/apiError";

export const useEvents = () => {
	const {
		data: events = [],
		isPending: loading,
		error,
	} = useQuery({
		queryKey: ["events"],
		queryFn: () => fetchEvents(),
	});

	const errorMessage = error ? getApiErrorMessage(error, i18n.t("UseEvents.error")) : null;

	return { events, loading, error: errorMessage };
};

export default useEvents;
