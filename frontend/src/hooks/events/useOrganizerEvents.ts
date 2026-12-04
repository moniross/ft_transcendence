import axios from "axios";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ResultTypes } from "@/components/layout/dashboard/events/DataTable";
import {
	deleteEvent,
	fetchOrganizerEvents,
	PublishEvent,
	submitEvent,
	UnpublishEvent,
} from "@/services/eventService";
import type { EventStatus, OrganizerEvent } from "@/types";

export const useOrganizerEvents = () => {
	const { t } = useTranslation();
	const [events, setEvents] = useState<OrganizerEvent[]>([]);
	const [resultsStatus, setResultsStatus] = useState<ResultTypes>("loading");
	const [loading, setLoading] = useState<string | null>(null);
	const [actionError, setActionError] = useState<string | null>(null);
	const [eventToDelete, setEventToDelete] = useState<OrganizerEvent | null>(null);
	const [isDeleting, setIsDeleting] = useState(false);

	useEffect(() => {
		const loadEvents = async () => {
			try {
				setResultsStatus("loading");
				const data = await fetchOrganizerEvents();
				setEvents(data);
				setResultsStatus(data.length === 0 ? "empty" : "results");
			} catch {
				setResultsStatus("error");
			}
		};
		loadEvents();
	}, []);

	const handleSubmit = async (eventId: string) => {
		try {
			setActionError(null);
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
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("MyEvents.errorSubmit"));
			} else {
				setActionError(t("MyEvents.errorSubmit"));
			}
		} finally {
			setLoading(null);
		}
	};

	const handlePublish = async (eventId: string) => {
		try {
			setActionError(null);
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
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("MyEvents.errorPublish"));
			} else {
				setActionError(t("MyEvents.errorPublish"));
			}
		} finally {
			setLoading(null);
		}
	};

	const handleUnpublish = async (eventId: string) => {
		try {
			setActionError(null);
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
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("MyEvents.errorUnpublish"));
			} else {
				setActionError(t("MyEvents.errorUnpublish"));
			}
		} finally {
			setLoading(null);
		}
	};

	const handleDelete = async (eventId: string) => {
		try {
			setActionError(null);
			setIsDeleting(true);
			await deleteEvent(eventId);
			setEvents((prevEvents) => prevEvents.filter((event) => event.id !== eventId));
			setEventToDelete(null);
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("MyEvents.errorDelete"));
			} else {
				setActionError(t("MyEvents.errorDelete"));
			}
		} finally {
			setIsDeleting(false);
		}
	};

	return {
		events,
		setEvents,
		resultsStatus,
		loading,
		actionError,
		setActionError,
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
