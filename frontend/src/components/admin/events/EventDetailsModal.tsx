import { Modal } from "@heroui/react";
import { EventCoverImage } from "@/components/events/EventCoverImage";
import { Avatar, Chip, Button } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/language/useLanguage";
import { formatDate } from "@/utils/formatDate";
import formatPrice from "@/utils/formatPrice";
import { getCategoryName } from "@/utils/categoryText";
import { statusMap } from "@/components/layout/dashboard/constants";
import type { AdminEventDetail } from "@/types";
import { LuCalendar, LuMapPin, LuTicket, LuTag } from "react-icons/lu";

interface EventDetailsModalProps {
	event: AdminEventDetail | null;
	onClose: () => void;
}

export const EventDetailsModal = ({ event, onClose }: EventDetailsModalProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();

	if (!event) {
		return null;
	}

	const startDate = formatDate(event.start_date, language);
	const endDate = formatDate(event.end_date, language);

	return (
		<Modal.Backdrop
			variant="opaque"
			isOpen={event !== null}
			onOpenChange={(isOpen) => !isOpen && onClose()}
		>
			<Modal.Container size="lg" placement="center">
				<Modal.Dialog className="rounded-xl border-thin border-default bg-surface-overlay p-6 shadow-raised max-h-[90vh] overflow-y-auto">
					<Modal.CloseTrigger />
					<Modal.Header className="flex flex-col gap-1 p-0 pb-4">
						<div className="flex items-center gap-2">
							<Chip color={statusMap[event.event_status]} variant="secondary">
								{t(
									`DataTable.status${event.event_status.charAt(0).toUpperCase() + event.event_status.slice(1)}`,
								)}
							</Chip>
							{event.categories?.categorie_name && (
								<span className="text-xs text-secondary font-medium">
									{getCategoryName(event.categories.categorie_name, t)}
								</span>
							)}
						</div>
						<Modal.Heading className="mt-1 wrap-anywhere font-display text-xl font-bold text-default">
							{event.title}
						</Modal.Heading>
					</Modal.Header>

					<Modal.Body className="flex flex-col gap-5 p-0 py-2">
						{event.cover_path && (
							<EventCoverImage
								src={event.cover_path}
								isPublished={event.event_status === "published"}
								alt={event.title}
								className="w-full h-48 rounded-xl object-cover border-thin border-default"
							/>
						)}

						<div className="flex items-center gap-3 rounded-xl bg-surface-raised p-4 border-thin border-default">
							<Avatar
								name={event.users.id}
								alt={event.users.display_name}
								src={event.users.avatar_path ?? undefined}
								size="md"
							/>
							<div className="flex flex-col min-w-0 flex-1">
								<span className="text-xs text-secondary">
									{t("AdminEvents.organizer")}
								</span>
								<span className="font-semibold text-default text-sm truncate">
									{event.users.display_name}
								</span>
								<span className="text-xs text-tertiary truncate">
									{event.users.email}
								</span>
							</div>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
							<div className="flex items-start gap-2.5 rounded-lg bg-surface-raised p-3 border-thin border-default">
								<LuCalendar className="size-4 text-primary shrink-0 mt-0.5" />
								<div className="flex min-w-0 flex-col wrap-anywhere">
									<span className="text-xs text-secondary">
										{t("AdminEvents.dateTime")}
									</span>
									<span className="font-medium text-default text-xs">
										{startDate.day} {startDate.month} {startDate.year}{" "}
										{startDate.time}
									</span>
									<span className="text-xs text-tertiary">
										→ {endDate.day} {endDate.month} {endDate.year}{" "}
										{endDate.time}
									</span>
								</div>
							</div>

							<div className="flex items-start gap-2.5 rounded-lg bg-surface-raised p-3 border-thin border-default">
								<LuMapPin className="size-4 text-primary shrink-0 mt-0.5" />
								<div className="flex min-w-0 flex-col wrap-anywhere">
									<span className="text-xs text-secondary">
										{t("AdminEvents.location")}
									</span>
									<span className="font-medium text-default text-xs">
										{event.event_location || t("AdminEvents.noLocation")}
									</span>
								</div>
							</div>

							<div className="flex items-start gap-2.5 rounded-lg bg-surface-raised p-3 border-thin border-default">
								<LuTag className="size-4 text-primary shrink-0 mt-0.5" />
								<div className="flex min-w-0 flex-col wrap-anywhere">
									<span className="text-xs text-secondary">
										{t("AdminEvents.price")}
									</span>
									<span className="font-medium text-default text-xs">
										{formatPrice(event.price, language)}
									</span>
								</div>
							</div>

							<div className="flex items-start gap-2.5 rounded-lg bg-surface-raised p-3 border-thin border-default">
								<LuTicket className="size-4 text-primary shrink-0 mt-0.5" />
								<div className="flex min-w-0 flex-col wrap-anywhere">
									<span className="text-xs text-secondary">
										{t("AdminEvents.capacity")}
									</span>
									<span className="font-medium text-default text-xs">
										{event.event_capacity
											? `${event.remaining_tickets ?? 0} / ${event.event_capacity}`
											: t("AdminEvents.unlimited")}
									</span>
								</div>
							</div>
						</div>

						{event.event_desc && (
							<div className="flex flex-col gap-1.5">
								<span className="text-xs font-semibold text-secondary uppercase tracking-wider">
									{t("AdminEvents.description")}
								</span>
								<p className="text-sm text-default leading-relaxed wrap-anywhere whitespace-pre-wrap bg-surface-raised p-3 rounded-lg border-thin border-default">
									{event.event_desc}
								</p>
							</div>
						)}

						{event.event_status === "rejected" && event.rejection_reason && (
							<div className="flex flex-col gap-1.5 rounded-lg bg-danger/10 p-3 border-thin border-danger/30">
								<span className="text-xs font-semibold text-danger uppercase tracking-wider">
									{t("AdminEvents.rejectionReason")}
								</span>
								<p className="text-sm text-danger leading-relaxed">
									{event.rejection_reason}
								</p>
							</div>
						)}
					</Modal.Body>

					<Modal.Footer className="flex justify-end pt-4">
						<Button variant="secondary" size="sm" onClick={onClose}>
							{t("AdminEvents.close")}
						</Button>
					</Modal.Footer>
				</Modal.Dialog>
			</Modal.Container>
		</Modal.Backdrop>
	);
};
