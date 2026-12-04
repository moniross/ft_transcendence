import { useQuery } from "@tanstack/react-query";

import i18n from "@/i18n";
import { fetchEventById } from "@/services/eventService";
import { getApiErrorMessage } from "@/utils/apiError";

export const useEventDetails = (id: string | undefined) => {
	const {
		data: event = null,
		isPending: loading,
		error,
		refetch,
	} = useQuery({
		queryKey: ["event", id],
		queryFn: () => fetchEventById(id!),
		enabled: Boolean(id),
	});

	if (!id) {
		return { event: null, loading: false, error: i18n.t("UseEventDetails.missingId"), refetch };
	}

	const errorMessage = error
		? getApiErrorMessage(error, i18n.t("UseEventDetails.loadError"))
		: null;

	return { event, loading, error: errorMessage, refetch };
};

export default useEventDetails;
