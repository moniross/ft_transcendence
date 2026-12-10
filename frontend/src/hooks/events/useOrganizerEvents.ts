import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { ResultTypes } from "@/components/layout/dashboard/events/DataTable";
import { useAuth } from "@/hooks/auth/useAuth";
import {
	deleteEvent,
	fetchOrganizerEvents,
	PublishEvent,
	submitEvent,
	UnpublishEvent,
} from "@/services/eventService";
import type { EventStatus, OrganizerEvent } from "@/types";
import { getApiErrorMessage } from "@/utils/apiError";

export const useOrganizerEvents = () => {
	const { t } = useTranslation();
	const { user } = useAuth();
	const userId = user?.id ?? null;
	const queryKey = ["events", "organizer", userId] as const;
	const queryClient = useQueryClient();
	const {
		data,
		isPending,
		isError,
		error: loadFailure,
		refetch: refetchEvents,
	} = useQuery<OrganizerEvent[]>({
		queryKey,
		queryFn: fetchOrganizerEvents,
		enabled: Boolean(userId),
	});
	const refetch = () => {
		if (!userId) {
			return;
		}
		void refetchEvents();
	};
	const events = data ?? [];
	const setEvents = (update: (previous: OrganizerEvent[]) => OrganizerEvent[]) => {
		if (!userId) {
			return;
		}
		queryClient.setQueryData<OrganizerEvent[]>(queryKey, (previous) => update(previous ?? []));
	};
	const resultsStatus: ResultTypes = isPending
		? "loading"
		: isError && !data
			? "error"
			: events.length === 0
				? "empty"
				: "results";
	const [loading, setLoading] = useState<string | null>(null);
	const [actionFailure, setActionFailure] = useState<{
		cause: unknown;
		fallbackKey: string;
	} | null>(null);
	const clearActionError = () => setActionFailure(null);
	const [eventToDelete, setEventToDelete] = useState<OrganizerEvent | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);

	const handleSubmit = async (eventId: string) => {
		try {
			clearActionError();
			setLoading(eventId);
			await submitEvent(eventId);
			setEvents((prevEvents) =>
				prevEvents.map((event) =>
					event.id === eventId
						? { ...event, event_status: "pending" as EventStatus }
						: event,
				),
			);
		} catch (err) {
			setActionFailure({ cause: err, fallbackKey: "MyEvents.errorSubmit" });
		} finally {
			setLoading(null);
		}
	};

	const handlePublish = async (eventId: string) => {
		try {
			clearActionError();
			setLoading(eventId);
			await PublishEvent(eventId);
			setEvents((prevEvents) =>
				prevEvents.map((event) =>
					event.id === eventId
						? { ...event, event_status: "published" as EventStatus }
						: event,
				),
			);
		} catch (err) {
			setActionFailure({ cause: err, fallbackKey: "MyEvents.errorPublish" });
		} finally {
			setLoading(null);
		}
	};

	const handleUnpublish = async (eventId: string) => {
		try {
			clearActionError();
			setLoading(eventId);
			await UnpublishEvent(eventId);
			setEvents((prevEvents) =>
				prevEvents.map((event) =>
					event.id === eventId
						? { ...event, event_status: "draft" as EventStatus }
						: event,
				),
			);
		} catch (err) {
			setActionFailure({ cause: err, fallbackKey: "MyEvents.errorUnpublish" });
		} finally {
			setLoading(null);
		}
	};

	const handleDelete = async (eventId: string) => {
		try {
			clearActionError();
			setIsDeleting(true);
			await deleteEvent(eventId);
			setEvents((prevEvents) => prevEvents.filter((event) => event.id !== eventId));
			setEventToDelete(null);
		} catch (err) {
			setActionFailure({ cause: err, fallbackKey: "MyEvents.errorDelete" });
		} finally {
			setIsDeleting(false);
		}
	};

	return {
		events,
		setEvents,
		refetch,
		resultsStatus,
		loading,
		error:
			resultsStatus === "error" && loadFailure
				? t(getApiErrorMessage(loadFailure, "DataTable.errorLoadFailed"))
				: null,
		actionError: actionFailure
			? t(getApiErrorMessage(actionFailure.cause, actionFailure.fallbackKey))
			: null,
		clearActionError,
		eventToDelete,
		setEventToDelete,
		isDeleting,
		handleSubmit,
		handlePublish,
		handleUnpublish,
		handleDelete,
	};
};

export default useOrganizerEvents;
