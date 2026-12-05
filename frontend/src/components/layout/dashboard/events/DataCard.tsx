import { Card, Separator } from "@heroui/react";
import { EventCoverImage } from "@/components/events/EventCoverImage";
import { Chip } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/utils/formatDate";
import { useLanguage } from "@/hooks/language/useLanguage";
import { LuCalendar, LuTicket } from "react-icons/lu";
import type { OrganizerEvent, EventStatus } from "@/types";
import { statusMap } from "@/components/layout/dashboard/constants";
import { EventActionButtons } from "./EventActionButtons";

interface DataCardProps {
	event: OrganizerEvent;
	loading: string | null;
	isDeleting: boolean;
	onView: (event: OrganizerEvent) => void;
	onSubmit: (id: string) => void;
	onPublish: (id: string) => void;
	onUnpublish: (id: string) => void;
	onDelete: (event: OrganizerEvent) => void;
}

export const DataCard = ({
	event,
	loading,
	isDeleting,
	onView,
	onSubmit,
	onPublish,
	onUnpublish,
	onDelete,
}: DataCardProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();

	const startDate = formatDate(event.start_date, language);
	const endDate = formatDate(event.end_date, language);

	const getStatusLabel = (status: EventStatus) => {
		switch (status) {
			case "draft":
				return t("DataCard.statusDraft");
			case "pending":
				return t("DataCard.statusPending");
			case "approved":
				return t("DataCard.statusApproved");
			case "published":
				return t("DataCard.statusPublished");
			case "rejected":
				return t("DataCard.statusRejected");
			case "suspended":
				return t("DataCard.statusSuspended");
			case "completed":
				return t("DataCard.statusCompleted");
		}
	};

	const formatTickets = (remaining: number | null, capacity: number | null) => {
		if (capacity === null || capacity === undefined) {
			return t("DataCard.unlimited");
		}
		return `${remaining ?? 0} / ${capacity}`;
	};

	return (
		<Card className="rounded-xl border-thin border-default bg-surface-raised p-4 shadow-sm">
			<Card.Header className="flex items-start justify-between gap-3 p-0">
				<div className="flex items-center gap-3 min-w-0">
					{event.cover_path && (
						<EventCoverImage
							src={event.cover_path}
							isPublished={event.event_status === "published"}
							alt={t("DataCard.coverAlt")}
							className="size-12 rounded-lg object-cover"
						/>
					)}
					<div className="flex flex-col min-w-0">
						<Card.Title className="font-semibold text-default text-sm">
							{event.title}
						</Card.Title>
						{event.categories?.categorie_name && (
							<Card.Description className="text-xs text-secondary truncate">
								{event.categories.categorie_name}
							</Card.Description>
						)}
					</div>
				</div>

				<Chip color={statusMap[event.event_status]} variant="secondary" size="sm">
					{getStatusLabel(event.event_status)}
				</Chip>
			</Card.Header>

			{event.event_status === "rejected" && event.rejection_reason && (
				<div className="mt-2 text-xs text-danger rounded-md bg-danger/10 px-2.5 py-1.5">
					<span className="font-medium">{t("DataCard.reason")}</span>{" "}
					{event.rejection_reason}
				</div>
			)}

			<Card.Content className="flex flex-col gap-2 p-0 my-3 text-xs text-secondary">
				<div className="flex items-center gap-2">
					<LuCalendar className="size-4 text-tertiary" aria-hidden="true" />
					<span className="font-medium text-default">
						{startDate.day} {startDate.month} {startDate.year}
						{" — "}
						{endDate.day} {endDate.month} {endDate.year}
					</span>
				</div>

				<div className="flex items-center gap-2">
					<LuTicket className="size-4 text-tertiary" aria-hidden="true" />
					<span>{formatTickets(event.remaining_tickets, event.event_capacity)}</span>
				</div>
			</Card.Content>

			<Separator />

			<Card.Footer className="flex justify-start gap-2">
				<EventActionButtons
					event={event}
					loading={loading}
					isDeleting={isDeleting}
					onView={onView}
					onSubmit={onSubmit}
					onPublish={onPublish}
					onUnpublish={onUnpublish}
					onDelete={onDelete}
				/>
			</Card.Footer>
		</Card>
	);
};
