import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";

import { EventForm } from "@/components/events/EventForm";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { OrganizerTips } from "@/components/layout/dashboard/OrganizerTips";
import { Alert, Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useEventDetails } from "@/hooks";

export const EditEvent = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { id } = useParams();
	const { event, loading, error } = useEventDetails(id);

	const backToEvents = (
		<Button variant="outline" size="md" onClick={() => navigate(ROUTES.DASHBOARD_MY_EVENTS)}>
			<LuArrowLeft className="size-4 rtl:rotate-180" aria-hidden="true" />
			{t("EditEvent.backToEvents")}
		</Button>
	);

	if (loading) {
		return <div className="p-8 text-center text-secondary">{t("EditEvent.loading")}</div>;
	}

	if (error || !event) {
		return (
			<div className="pb-16">
				<PageHeader
					badge={t("EditEvent.badge")}
					title={t("EditEvent.title")}
					action={backToEvents}
				/>
				<div role="alert">
					<Alert variant="danger" title={t("EditEvent.loadError")}>
						{error ?? t("EditEvent.loadError")}
					</Alert>
				</div>
			</div>
		);
	}

	if (event.event_status !== "draft" && event.event_status !== "rejected") {
		return (
			<div className="pb-16">
				<PageHeader
					badge={t("EditEvent.badge")}
					title={t("EditEvent.title")}
					subtitle={event.title}
					action={backToEvents}
				/>
				<div role="alert">
					<Alert variant="danger" title={t("EditEvent.ineligibleTitle")}>
						{t("EditEvent.ineligibleBody")}
					</Alert>
				</div>
			</div>
		);
	}

	return (
		<div className="pb-16">
			<PageHeader
				badge={t("EditEvent.badge")}
				title={t("EditEvent.title")}
				subtitle={event.title}
				action={backToEvents}
			/>

			{event.rejection_reason && (
				<div role="alert">
					<Alert variant="danger" title={t("EditEvent.rejectionTitle")} className="mb-6">
						{event.rejection_reason}
					</Alert>
				</div>
			)}

			<div className="flex flex-col lg:flex-row gap-8">
				<div className="w-full lg:flex-1">
					<EventForm key={event.id} event={event} />
				</div>

				<div className="w-full lg:w-80 xl:w-96 lg:sticky lg:top-20">
					<OrganizerTips />
				</div>
			</div>
		</div>
	);
};

export default EditEvent;
