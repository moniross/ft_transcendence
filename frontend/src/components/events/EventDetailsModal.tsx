import { useContext, useState } from "react";
import { Modal, OverlayTriggerStateContext, Spinner } from "@heroui/react";
import { useTranslation } from "react-i18next";
import {
	LuCalendar,
	LuCheck,
	LuClock,
	LuMapPin,
	LuShare2,
	LuTicket,
	LuUsers,
} from "react-icons/lu";
import { Link, useLocation } from "react-router-dom";

import { EventCoverFallback } from "@/components/events/EventCoverFallback";
import { EventCoverImage } from "@/components/events/EventCoverImage";
import { Alert, Avatar, Button, Chip, ResultsState } from "@/components/ui";
import { PurchaseForm } from "@/components/events/PurchaseForm";
import { ROUTES } from "@/constants";
import { useAuth, useCheckoutTicket, useLanguage } from "@/hooks";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useEventInventory } from "@/hooks/useEventInventory";
import type { Event, OrganizerEvent } from "@/types";
import { formatDate } from "@/utils/formatDate";
import formatPrice from "@/utils/formatPrice";
import { getCategoryName } from "@/utils/categoryText";

const formatFullDateTime = (
	dateValue: string,
	language: ReturnType<typeof useLanguage>["language"],
) => {
	const formatted = formatDate(dateValue, language);
	return `${formatted.day} ${formatted.month} ${formatted.year} · ${formatted.time}`;
};

export interface EventDetailsModalProps {
	event: Event | OrganizerEvent;
	cancelledCheckout?: boolean;
	checkoutSessionId?: string;
	isOpen?: boolean;
	onOpenChange?: (isOpen: boolean) => void;
}

export const EventDetailsModal = ({
	event,
	cancelledCheckout = false,
	checkoutSessionId,
	isOpen,
	onOpenChange,
}: EventDetailsModalProps) => {
	const { t } = useTranslation();
	const overlayState = useContext(OverlayTriggerStateContext);
	useEventInventory(
		event.id,
		(isOpen ?? overlayState?.isOpen ?? true) && event.event_status === "published",
	);
	const routeLocation = useLocation();
	const { language } = useLanguage();
	const { user, isAuthenticated, isLoading: authLoading } = useAuth();
	const [failedCover, setFailedCover] = useState<string | null>(null);
	const { copied, copy } = useCopyToClipboard();

	const handleShare = async () => {
		const shareUrl = new URL(
			`${ROUTES.HOME}?event=${encodeURIComponent(event.id)}`,
			window.location.origin,
		).toString();

		if (typeof navigator.share === "function") {
			try {
				await navigator.share({
					title: event.title,
					text: event.title,
					url: shareUrl,
				});
				return;
			} catch (error) {
				if (error instanceof DOMException && error.name === "AbortError") {
					return;
				}
			}
		}

		await copy(shareUrl);
	};
	const canWatchCheckout = !authLoading && isAuthenticated && user?.user_role === "USER";
	const {
		ticket,
		pending,
		loading: checkoutLoading,
		error: checkoutError,
		refetch: refetchCheckout,
	} = useCheckoutTicket(canWatchCheckout ? checkoutSessionId : undefined, canWatchCheckout);
	const confirmedTicket =
		ticket &&
		ticket.event_id === event.id &&
		(ticket.status === "active" || ticket.status === "used")
			? ticket
			: null;

	const cover = event.cover_path;
	const category = event.categories?.categorie_name
		? getCategoryName(event.categories.categorie_name, t)
		: t("EventDetails.uncategorized");
	const formattedPrice =
		Number(event.price) === 0 ? t("EventDetails.free") : formatPrice(event.price, language);
	const location = event.event_location?.trim() || t("EventDetails.locationNotProvided");
	const description = event.event_desc?.trim();

	const capacityText =
		event.event_capacity === null
			? t("EventDetails.unlimited")
			: typeof event.event_capacity === "number"
				? event.event_capacity.toLocaleString(language)
				: null;

	const remainingTicketsText =
		event.remaining_tickets === null
			? t("EventDetails.unlimited")
			: typeof event.remaining_tickets === "number"
				? event.remaining_tickets <= 0
					? t("EventDetails.soldOut")
					: t("EventDetails.ticketsLeft", { count: event.remaining_tickets })
				: null;

	const organizer = "users" in event ? event.users : undefined;
	const organizerName = organizer?.display_name?.trim();
	const organizerEmail = organizer?.email?.trim();
	const organizerAvatar = organizerName ? (
		<Avatar
			name={event.organizer_id}
			alt={organizerName}
			src={organizer?.avatar_path ?? undefined}
			size="sm"
			variant="secondary"
		/>
	) : null;

	const details = [
		{
			key: "starts",
			icon: LuCalendar,
			label: t("EventDetails.starts"),
			value: formatFullDateTime(event.start_date, language),
		},
		{
			key: "ends",
			icon: LuClock,
			label: t("EventDetails.ends"),
			value: formatFullDateTime(event.end_date, language),
		},
		{
			key: "location",
			icon: LuMapPin,
			label: t("EventDetails.location"),
			value: location,
		},
		{
			key: "capacity",
			icon: LuUsers,
			label: t("EventDetails.capacity"),
			value: capacityText,
		},
		{
			key: "remainingTickets",
			icon: LuTicket,
			label: t("EventDetails.remainingTickets"),
			value: remainingTicketsText,
		},
	];

	return (
		<Modal.Backdrop variant="opaque" isOpen={isOpen} onOpenChange={onOpenChange}>
			<Modal.Container scroll="inside">
				<Modal.Dialog
					aria-label={event.title}
					className="w-2xl max-w-full rounded-2xl border-thin border-default bg-surface-overlay p-0 text-start text-default shadow-overlay"
				>
					<Modal.CloseTrigger className="z-10 bg-surface-overlay/85 text-default shadow-raised backdrop-blur-sm hover:bg-surface-overlay" />

					<Modal.Body className="flex flex-col p-0">
						{cover && cover !== failedCover ? (
							<EventCoverImage
								src={cover}
								isPublished={event.event_status === "published"}
								alt={event.title}
								loading="lazy"
								decoding="async"
								onError={() => setFailedCover(cover)}
								className="h-56 w-full object-cover sm:h-72"
							/>
						) : (
							<EventCoverFallback
								category={category}
								className="h-44 w-full sm:h-56"
							/>
						)}

						<div className="flex flex-col gap-5 p-5 sm:p-6">
							{checkoutSessionId && !isAuthenticated && !authLoading && (
								<Alert variant="secondary">
									{t("EventDetails.purchase.loginToSeeTicket")}{" "}
									<Link
										className="underline"
										to={ROUTES.LOGIN}
										state={{ from: routeLocation }}
									>
										{t("EventDetails.purchase.loginRequired")}
									</Link>
								</Alert>
							)}
							{confirmedTicket && (
								<div>
									<Alert
										variant="success"
										title={t("EventDetails.purchase.successTitle")}
									>
										{t("EventDetails.purchase.successBody", {
											code: confirmedTicket.ticket_code,
										})}{" "}
										<Link className="ms-2 underline" to={ROUTES.MY_TICKETS}>
											{t("EventDetails.purchase.viewTickets")}
										</Link>
									</Alert>
								</div>
							)}
							{checkoutLoading && (
								<div
									role="status"
									className="flex items-center gap-2 text-sm text-secondary"
								>
									<Spinner size="sm" />
									{t("EventDetails.purchase.checkingTicket")}
								</div>
							)}
							{pending && (
								<div>
									<Alert
										variant="primary"
										title={t("EventDetails.purchase.pendingTitle")}
									>
										<span className="block">
											{t("EventDetails.purchase.pendingBody")}
										</span>
										<Button
											size="sm"
											variant="secondary"
											onClick={refetchCheckout}
											className="mt-3"
										>
											{t("EventDetails.purchase.checkAgain")}
										</Button>
									</Alert>
								</div>
							)}
							{checkoutError && (
								<Alert
									variant="danger"
									title={t("EventDetails.purchase.errorTitle")}
								>
									<span className="block">{checkoutError}</span>
									<Button
										size="sm"
										variant="primary"
										onPress={refetchCheckout}
										className="mt-3"
									>
										{t("ResultsState.tryAgain")}
									</Button>
								</Alert>
							)}
							{cancelledCheckout && (
								<Alert
									variant="primary"
									title={t("EventDetails.purchase.cancelledTitle")}
								>
									{t("EventDetails.purchase.cancelledBody")}
								</Alert>
							)}
							<Modal.Header className="flex flex-col gap-3 p-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
								<Modal.Heading className="min-w-0 wrap-anywhere font-display text-2xl font-bold leading-tight text-default">
									<bdi>{event.title}</bdi>
								</Modal.Heading>

								<div className="flex shrink-0 flex-wrap items-center gap-2">
									<Chip variant="secondary" radius="full" className="text-sm">
										{category}
									</Chip>
									<Chip
										radius="full"
										className="bg-highlight font-bold text-on-highlight text-sm"
									>
										{formattedPrice}
									</Chip>
									{event.event_status === "published" && (
										<Button
											variant="secondary"
											size="sm"
											radius="full"
											onClick={handleShare}
											aria-label={
												copied
													? t("EventDetails.linkCopied")
													: t("EventDetails.share")
											}
											className="inline-flex items-center gap-1.5 px-3"
										>
											{copied ? (
												<LuCheck className="size-3.5 text-success" />
											) : (
												<LuShare2 className="size-3.5" />
											)}
											<span>
												{copied
													? t("EventDetails.linkCopied")
													: t("EventDetails.share")}
											</span>
										</Button>
									)}
								</div>
							</Modal.Header>

							<dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-xl bg-surface p-4 sm:grid-cols-2">
								{details
									.filter((item) => item.value !== null)
									.map(({ key, icon: Icon, label, value }) => (
										<div key={key} className="flex items-start gap-3">
											<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-raised text-secondary">
												<Icon className="size-4" />
											</span>
											<div className="flex min-w-0 flex-col gap-0.5">
												<dt className="text-xs font-medium text-secondary">
													{label}
												</dt>
												<dd className="wrap-anywhere text-sm font-semibold text-default">
													{value}
												</dd>
											</div>
										</div>
									))}
							</dl>

							<section className="flex flex-col gap-1.5">
								<h3 className="font-display text-md font-semibold text-default">
									{t("EventDetails.about")}
								</h3>
								<ResultsState
									loading={false}
									isEmpty={!description}
									emptyMessage={t("EventDetails.noDescription")}
								>
									<p className="wrap-anywhere whitespace-pre-line text-sm leading-relaxed text-secondary">
										{description}
									</p>
								</ResultsState>
							</section>

							{(organizerName || organizerEmail) && (
								<div className="flex items-center border-t-thin border-secondary pt-4">
									<div className="flex min-w-0 items-center gap-3">
										{organizerAvatar}
										<div className="flex min-w-0 flex-wrap items-baseline gap-x-4 gap-y-1">
											{organizerName && (
												<div className="flex min-w-0 items-baseline gap-2">
													<span className="text-xs text-secondary">
														{t("EventDetails.organizer")}:
													</span>
													<span className="truncate text-sm font-semibold text-default">
														<bdi>{organizerName}</bdi>
													</span>
												</div>
											)}
											{organizerEmail && (
												<div className="min-w-0 wrap-anywhere text-sm">
													<span className="me-2 text-xs text-secondary">
														{t("EventDetails.organizerEmail")}:
													</span>
													<bdi className="font-semibold text-default">
														{organizerEmail}
													</bdi>
												</div>
											)}
										</div>
									</div>
								</div>
							)}

							{!authLoading && (!isAuthenticated || user?.user_role === "USER") && (
								<PurchaseForm
									event={event}
									purchased={Boolean(confirmedTicket)}
								/>
							)}
						</div>
					</Modal.Body>
				</Modal.Dialog>
			</Modal.Container>
		</Modal.Backdrop>
	);
};

export default EventDetailsModal;
