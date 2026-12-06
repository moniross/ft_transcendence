import { useTranslation } from "react-i18next";
import { LuCalendar } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

import { EventCoverImage } from "@/components/events/EventCoverImage";
import { Button, Chip } from "@/components/ui";
import { statusMap } from "@/components/layout/dashboard/constants";
import { DashboardEventsSection } from "@/components/layout/dashboard/DashboardEventsSection";
import type { ResultTypes } from "@/components/layout/dashboard/events/DataTable";
import { ROUTES } from "@/constants";
import { useLanguage } from "@/hooks/language/useLanguage";
import type { EventStatus, OrganizerEvent } from "@/types";
import { formatDate } from "@/utils/formatDate";

export interface NeedsAttentionSectionProps {
	events: OrganizerEvent[];
	resultsStatus: ResultTypes;
	errorMessage: string | null;
	loadingId: string | null;
	onSubmit: (eventId: string) => void;
	onPublish: (eventId: string) => void;
}

export const NeedsAttentionSection = ({
	events,
	resultsStatus,
	errorMessage,
	loadingId,
	onSubmit,
	onPublish,
}: NeedsAttentionSectionProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const navigate = useNavigate();

	const statusLabels: Partial<Record<EventStatus, string>> = {
		rejected: t("NeedsAttentionSection.statusRejected"),
		approved: t("NeedsAttentionSection.statusApproved"),
		draft: t("NeedsAttentionSection.statusDraft"),
	};

	const actionableEvents = events
		.filter((event) => event.event_status in statusLabels)
		.slice(0, 4);

	return (
		<DashboardEventsSection
			title={t("NeedsAttentionSection.title")}
			subtitle={t("NeedsAttentionSection.subtitle")}
			viewAllLabel={t("NeedsAttentionSection.viewAll")}
			onViewAll={() => navigate(ROUTES.DASHBOARD_MY_EVENTS)}
			resultsStatus={resultsStatus}
			errorMessage={errorMessage ?? t("NeedsAttentionSection.errorLoadFailed")}
			isEmpty={actionableEvents.length === 0}
			emptyMessage={t("NeedsAttentionSection.emptyDescription")}
		>
			{actionableEvents.map((event) => {
				const startDate = formatDate(event.start_date, language);
				const endDate = formatDate(event.end_date, language);
				const isPending = loadingId === event.id;
				const isApproved = event.event_status === "approved";

				return (
					<div
						key={event.id}
						className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
					>
						<div className="flex min-w-0 flex-1 flex-col gap-2">
							<div className="flex items-start gap-3">
								{event.cover_path && (
									<EventCoverImage
										src={event.cover_path}
										isPublished={event.event_status === "published"}
										alt={t("NeedsAttentionSection.coverAlt")}
										className="size-11 shrink-0 rounded-lg object-cover"
									/>
								)}

								<div className="flex min-w-0 flex-1 flex-col gap-1">
									<div className="flex flex-wrap items-center gap-2">
										<span className="truncate text-sm font-semibold text-default">
											{event.title}
										</span>
										<Chip
											color={statusMap[event.event_status]}
											variant="secondary"
											size="sm"
										>
											{statusLabels[event.event_status]}
										</Chip>
									</div>

									<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-secondary">
										{event.categories?.categorie_name && (
											<span className="truncate">
												{event.categories.categorie_name}
											</span>
										)}
										<span className="inline-flex items-center gap-1.5">
											<LuCalendar className="size-3.5 text-tertiary" />
											<span>
												{startDate.day} {startDate.month} {startDate.year} —{" "}
												{endDate.day} {endDate.month} {endDate.year}
											</span>
										</span>
									</div>
								</div>
							</div>

							{event.event_status === "rejected" && event.rejection_reason && (
								<div className="rounded-md bg-danger/10 px-2.5 py-1.5 text-xs text-danger">
									<span className="font-medium">
										{t("NeedsAttentionSection.reason")}
									</span>{" "}
									{event.rejection_reason}
								</div>
							)}
						</div>

						<div className="flex shrink-0 items-center gap-2">
							{!isApproved && (
								<Button
									variant="secondary"
									size="sm"
									onClick={() =>
										navigate(
											ROUTES.DASHBOARD_EDIT_EVENT.replace(":id", event.id),
										)
									}
								>
									{t("NeedsAttentionSection.actionEdit")}
								</Button>
							)}
							<Button
								variant="primary"
								size="sm"
								isPending={isPending}
								isDisabled={loadingId !== null}
								onClick={() =>
									isApproved ? onPublish(event.id) : onSubmit(event.id)
								}
							>
								{isApproved
									? isPending
										? t("NeedsAttentionSection.actionPublishing")
										: t("NeedsAttentionSection.actionPublish")
									: isPending
										? t("NeedsAttentionSection.actionSubmitting")
										: t("NeedsAttentionSection.actionSubmit")}
							</Button>
						</div>
					</div>
				);
			})}
		</DashboardEventsSection>
	);
};

export default NeedsAttentionSection;
