import { useState } from "react";
import { Modal } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuCalendar, LuTicket } from "react-icons/lu";
import { useNavigate } from "react-router-dom";

import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { Button } from "@/components/ui";
import { DashboardEventsSection } from "@/components/layout/dashboard/DashboardEventsSection";
import type { ResultTypes } from "@/components/layout/dashboard/events/DataTable";
import { ROUTES } from "@/constants";
import { useLanguage } from "@/hooks/language/useLanguage";
import type { OrganizerEvent } from "@/types";
import { formatDate } from "@/utils/formatDate";

export interface PublishedEventsSectionProps {
	events: OrganizerEvent[];
	resultsStatus: ResultTypes;
}

export const PublishedEventsSection = ({ events, resultsStatus }: PublishedEventsSectionProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const navigate = useNavigate();
	const [eventToView, setEventToView] = useState<OrganizerEvent | null>(null);
	const [isDetailsOpen, setIsDetailsOpen] = useState(false);

	const publishedEvents = events
		.filter((event) => event.event_status === "published")
		.slice(0, 4);

	const formatTickets = (remaining: number | null, capacity: number | null) => {
		if (capacity === null || capacity === undefined) {
			return t("PublishedEventsSection.unlimited");
		}
		return `${remaining ?? 0} / ${capacity}`;
	};

	return (
		<>
			<DashboardEventsSection
				title={t("PublishedEventsSection.title")}
				subtitle={t("PublishedEventsSection.subtitle")}
				viewAllLabel={t("PublishedEventsSection.viewAll")}
				onViewAll={() => navigate(`${ROUTES.DASHBOARD_MY_EVENTS}?status=published`)}
				resultsStatus={resultsStatus}
				errorMessage={t("PublishedEventsSection.errorLoadFailed")}
				isEmpty={publishedEvents.length === 0}
				emptyMessage={t("PublishedEventsSection.emptyDescription")}
			>
				{publishedEvents.map((event) => {
					const startDate = formatDate(event.start_date, language);
					const endDate = formatDate(event.end_date, language);

					return (
						<div
							key={event.id}
							className="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
						>
							<div className="flex min-w-0 flex-1 items-start gap-3">
								{event.cover_image && (
									<img
										src={event.cover_image}
										alt={t("PublishedEventsSection.coverAlt")}
										className="size-11 shrink-0 rounded-lg object-cover"
									/>
								)}

								<div className="flex min-w-0 flex-1 flex-col gap-1">
									<span className="truncate text-sm font-semibold text-default">
										{event.title}
									</span>

									<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-secondary">
										<span className="inline-flex items-center gap-1.5">
											<LuCalendar
												className="size-3.5 text-tertiary"
												aria-hidden="true"
											/>
											<span>
												{startDate.day} {startDate.month} {startDate.year} —{" "}
												{endDate.day} {endDate.month} {endDate.year}
											</span>
										</span>

										<span className="inline-flex items-center gap-1.5">
											<LuTicket
												className="size-3.5 text-tertiary"
												aria-hidden="true"
											/>
											<span>
												{formatTickets(
													event.remaining_tickets,
													event.event_capacity,
												)}
											</span>
										</span>
									</div>
								</div>
							</div>

							<div className="flex shrink-0 items-center">
								<Button
									variant="ghost-soft"
									className="text-primary"
									size="sm"
									onClick={() => {
										setEventToView(event);
										setIsDetailsOpen(true);
									}}
								>
									{t("PublishedEventsSection.actionView")}
								</Button>
							</div>
						</div>
					);
				})}
			</DashboardEventsSection>

			<Modal isOpen={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
				{eventToView && <EventDetailsModal event={eventToView} />}
			</Modal>
		</>
	);
};

export default PublishedEventsSection;
