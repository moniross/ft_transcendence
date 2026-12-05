import { useContext, useEffect, useState } from "react";
import { Modal, OverlayTriggerStateContext } from "@heroui/react";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import { LuCalendar, LuClock, LuMapPin, LuTicket, LuUsers } from "react-icons/lu";
import { Link, useLocation } from "react-router-dom";

import { EventCoverImage } from "@/components/events/EventCoverImage";
import { Alert, Avatar, Chip } from "@/components/ui";
import { PurchaseForm } from "@/components/events/PurchaseForm";
import { ROUTES } from "@/constants";
import { useAuth, useLanguage } from "@/hooks";
import { fetchCheckoutTicket } from "@/services/checkoutService";
import type { Event, OrganizerEvent, PurchasedTicket } from "@/types";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate } from "@/utils/formatDate";
import formatPrice from "@/utils/formatPrice";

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
}

export const EventDetailsModal = ({
	event,
	cancelledCheckout = false,
	checkoutSessionId,
}: EventDetailsModalProps) => {
	const { t } = useTranslation();
	const routeLocation = useLocation();
	const { language } = useLanguage();
	const { user, isAuthenticated } = useAuth();
	const [failedCover, setFailedCover] = useState<string | null>(null);
	const [checkoutResult, setCheckoutResult] = useState<{
		sessionId: string;
		ticket?: PurchasedTicket;
		pending?: boolean;
		error?: string;
	} | null>(null);
	const overlayState = useContext(OverlayTriggerStateContext);
	const activeCheckoutResult =
		checkoutResult?.sessionId === checkoutSessionId ? checkoutResult : null;

	useEffect(() => {
		if (!checkoutSessionId || !isAuthenticated) {
			return;
		}

		void fetchCheckoutTicket(checkoutSessionId)
			.then((ticket) => setCheckoutResult({ sessionId: checkoutSessionId, ticket }))
			.catch((error: unknown) => {
				const status = isAxiosError(error) ? error.response?.status : undefined;
				if (status === 402) {
					setCheckoutResult({ sessionId: checkoutSessionId, pending: true });
					return;
				}
				const message =
					status === 403
						? t("EventDetails.purchase.notYourCheckout")
						: status === 404
							? t("EventDetails.purchase.checkoutNotFound")
							: status === 409
								? t("EventDetails.purchase.paymentMismatch")
								: status === 502
									? t("EventDetails.purchase.paymentUnavailable")
									: getApiErrorMessage(
											error,
											t("EventDetails.purchase.errorTitle"),
										);
				setCheckoutResult({ sessionId: checkoutSessionId, error: message });
			});
	}, [checkoutSessionId, isAuthenticated, t]);

	const cover = event.cover_path;
	const category = event.categories?.categorie_name ?? t("EventDetails.uncategorized");
	const formattedPrice =
		Number(event.price) === 0 ? t("EventDetails.free") : formatPrice(event.price, language);
	const location = event.event_location?.trim() || t("EventDetails.locationNotProvided");
	const description = event.event_desc?.trim() || t("EventDetails.noDescription");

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
	const organizerProfilePath = event.organizer_id
		? ROUTES.PUBLIC_PROFILE.replace(":id", encodeURIComponent(event.organizer_id))
		: null;
	const organizerAvatar = organizerName ? (
		<Avatar
			name={organizerName}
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
		<Modal.Backdrop variant="opaque">
			<Modal.Container scroll="inside">
				<Modal.Dialog className="w-2xl max-w-full rounded-2xl border-thin border-default bg-surface-overlay p-0 text-start text-default shadow-overlay">
					<Modal.CloseTrigger
						aria-label={t("EventDetails.close")}
						className="z-10 bg-surface-overlay/85 text-default shadow-raised backdrop-blur-sm hover:bg-surface-overlay"
					/>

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
							<div className="flex h-44 w-full flex-col items-center justify-center gap-2 bg-surface-sunken text-tertiary sm:h-56">
								<LuCalendar size={36} className="opacity-60" aria-hidden="true" />
								<span className="text-sm font-medium">{category}</span>
							</div>
						)}

						<div className="flex flex-col gap-5 p-5 sm:p-6">
							{checkoutSessionId && !isAuthenticated && (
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
							{activeCheckoutResult?.ticket && (
								<div role="status" aria-live="polite">
									<Alert
										variant="success"
										title={t("EventDetails.purchase.successTitle")}
									>
										{t("EventDetails.purchase.successBody", {
											code: activeCheckoutResult.ticket.ticket_code,
										})}{" "}
										<Link className="ms-2 underline" to={ROUTES.MY_TICKETS}>
											{t("EventDetails.purchase.viewTickets")}
										</Link>
									</Alert>
								</div>
							)}
							{activeCheckoutResult?.pending && (
								<div role="status" aria-live="polite">
									<Alert
										variant="primary"
										title={t("EventDetails.purchase.pendingTitle")}
									>
										{t("EventDetails.purchase.pendingBody")}
									</Alert>
								</div>
							)}
							{activeCheckoutResult?.error && (
								<div role="status" aria-live="polite">
									<Alert
										variant="danger"
										title={t("EventDetails.purchase.errorTitle")}
									>
										{activeCheckoutResult.error}
									</Alert>
								</div>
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
								<Modal.Heading className="font-display text-2xl font-bold leading-tight text-default">
									{event.title}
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
								</div>
							</Modal.Header>

							<dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-xl bg-surface p-4 sm:grid-cols-2">
								{details
									.filter((item) => item.value !== null)
									.map(({ key, icon: Icon, label, value }) => (
										<div key={key} className="flex items-start gap-3">
											<span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-raised text-secondary">
												<Icon size={16} aria-hidden="true" />
											</span>
											<div className="flex min-w-0 flex-col gap-0.5">
												<dt className="text-xs font-medium text-secondary">
													{label}
												</dt>
												<dd className="text-sm font-semibold text-default">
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
								<p className="whitespace-pre-line text-sm leading-relaxed text-secondary">
									{description}
								</p>
							</section>

							{organizerName && (
								<div className="flex items-center border-t-thin border-secondary pt-4">
									{organizerProfilePath ? (
										<Link
											to={organizerProfilePath}
											onClick={() => overlayState?.close()}
											className="group flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focused"
										>
											{organizerAvatar}
											<div className="flex min-w-0 items-baseline gap-2">
												<span className="text-xs text-secondary">
													{t("EventDetails.organizer")}:
												</span>
												<span className="truncate text-sm font-semibold text-default transition-colors group-hover:text-primary group-hover:underline">
													{organizerName}
												</span>
											</div>
										</Link>
									) : (
										<div className="flex min-w-0 items-center gap-3">
											{organizerAvatar}
											<div className="flex min-w-0 items-baseline gap-2">
												<span className="text-xs text-secondary">
													{t("EventDetails.organizer")}:
												</span>
												<span className="truncate text-sm font-semibold text-default">
													{organizerName}
												</span>
											</div>
										</div>
									)}
								</div>
							)}

							{user?.user_role === "USER" && (
								<div className="border-t-thin border-secondary pt-4">
									<PurchaseForm
										event={event}
										purchased={Boolean(activeCheckoutResult?.ticket)}
									/>
								</div>
							)}
						</div>
					</Modal.Body>
				</Modal.Dialog>
			</Modal.Container>
		</Modal.Backdrop>
	);
};

export default EventDetailsModal;
