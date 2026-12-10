import { useEffect, useRef, useState } from "react";
import { Dropdown } from "@heroui/react";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import { LuEllipsisVertical, LuMapPin } from "react-icons/lu";

import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { EventModalMessage } from "@/components/events/EventModalMessage";
import { Alert, Button, Chip, Pagination, ResultsState } from "@/components/ui";
import { CancelTicketModal } from "@/components/tickets/CancelTicketModal";
import { TicketQrModal } from "@/components/tickets/TicketQrModal";
import { useCancelTicket, useEventDetails, useMyTickets } from "@/hooks";
import type { UserTicket } from "@/types";
import { getApiErrorMessage } from "@/utils/apiError";

const CANCEL_ERROR_KEYS: Record<number, string> = {
	409: "MyTickets.cancelErrorUnavailable",
	400: "MyTickets.cancelErrorNotAllowed",
};

const statusColors = {
	active: "success",
	used: "default",
	cancelled: "danger",
} as const;

const DROPDOWN_ITEM_CLASS =
	"cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-surface-hovered focus:bg-surface-hovered transition-colors";

export const MyTickets = () => {
	const { t } = useTranslation();
	const [page, setPage] = useState(1);
	const [qrTicket, setQrTicket] = useState<UserTicket | null>(null);
	const [cancelTicket, setCancelTicket] = useState<UserTicket | null>(null);
	const [cancelError, setCancelError] = useState<string | null>(null);
	const [selectedEvent, setSelectedEvent] = useState<{
		eventId: string;
		ticketId: string;
	} | null>(null);
	const focusAfterCancelRef = useRef<string | null>(null);
	const actionTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
	const eventTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
	const { tickets, loading, error, refetch, meta } = useMyTickets({ page });
	const { mutate: cancelTicketMutation, isPending: isCancelling } = useCancelTicket();
	const {
		event,
		loading: eventLoading,
		error: eventError,
	} = useEventDetails(selectedEvent?.eventId);

	useEffect(() => {
		if (meta.totalPages > 0 && page > meta.totalPages) {
			// eslint-disable-next-line react-hooks/set-state-in-effect
			setPage(meta.totalPages);
		}
	}, [meta.totalPages, page]);

	const closeEventModal = () => {
		const ticketId = selectedEvent?.ticketId;
		setSelectedEvent(null);
		if (ticketId) {
			requestAnimationFrame(() => eventTriggerRefs.current[ticketId]?.focus());
		}
	};

	useEffect(() => {
		const ticketId = focusAfterCancelRef.current;
		const trigger = ticketId ? actionTriggerRefs.current[ticketId] : null;

		if (cancelTicket === null && trigger && !trigger.disabled) {
			trigger.focus();
			focusAfterCancelRef.current = null;
		}
	}, [cancelTicket, isCancelling]);

	const getCancelErrorKey = (error: unknown) => {
		const status = isAxiosError(error) ? error.response?.status : undefined;
		const fallback = (status && CANCEL_ERROR_KEYS[status]) || "MyTickets.cancelErrorGeneric";

		return getApiErrorMessage(error, fallback);
	};

	const cancelErrorMessage = cancelError ? t(cancelError) : null;

	const closeCancelDialog = () => {
		setCancelTicket(null);
		setCancelError(null);
	};

	const confirmCancelTicket = (id: string) => {
		setCancelError(null);
		cancelTicketMutation(id, {
			onSuccess: () => {
				focusAfterCancelRef.current = id;
				setCancelTicket(null);
			},
			onError: (error) => setCancelError(getCancelErrorKey(error)),
		});
	};

	const statusLabels = {
		active: t("MyTickets.statusActive"),
		used: t("MyTickets.statusUsed"),
		cancelled: t("MyTickets.statusCancelled"),
	};

	return (
		<section className="mx-auto w-full max-w-content px-4 py-10 md:py-16">
			<header className="mb-8 flex flex-col items-center gap-4 text-center">
				<Chip>{t("MyTickets.badge")}</Chip>
				<h1 className="font-display text-3xl font-bold tracking-tight text-default md:text-5xl lg:text-6xl">
					{t("MyTickets.title")}
				</h1>
				<p className="max-w-md text-sm text-secondary md:text-md lg:text-lg">
					{t("MyTickets.description")}
				</p>
			</header>

			<ResultsState
				loading={loading}
				error={error ? t(getApiErrorMessage(error, "MyTickets.error")) : null}
				isEmpty={tickets.length === 0}
				emptyMessage={t("MyTickets.empty")}
				layout="list"
				onRetry={() => void refetch()}
			>
				<ul className="grid min-w-0 gap-3">
					{tickets.map((ticket) => (
						<li
							key={ticket.id}
							className="min-w-0 rounded-lg border-thin border-default bg-surface-raised p-4 shadow-raised md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-4"
						>
							<div className="min-w-0">
								<h2
									className="truncate font-semibold text-default"
									title={ticket.events.title}
								>
									{ticket.events.title}
								</h2>
								<p className="mt-2 flex min-w-0 items-center gap-2 text-sm text-secondary">
									<LuMapPin className="size-4 shrink-0" />
									<span className="truncate">
										{ticket.events.event_location ??
											t("MyTickets.locationNotProvided")}
									</span>
								</p>
								<Button
									variant="ghost"
									size="sm"
									onClick={() =>
										setSelectedEvent({
											eventId: ticket.event_id,
											ticketId: ticket.id,
										})
									}
									ref={(element) => {
										eventTriggerRefs.current[ticket.id] = element;
									}}
									className="mt-3 h-auto min-w-0 p-0 text-sm font-medium text-primary underline-offset-4 hover:underline"
								>
									{t("MyTickets.viewEvent")}
								</Button>
							</div>
							<div className="mt-4 flex items-center justify-between gap-2 md:mt-0 md:justify-end">
								<Chip
									color={statusColors[ticket.status]}
									variant="secondary"
									className="capitalize"
								>
									{statusLabels[ticket.status]}
								</Chip>
								<Dropdown>
									<Button
										variant="secondary"
										size="sm"
										isIconOnly
										isDisabled={isCancelling}
										aria-label={t("MyTickets.ticketActions")}
										ref={(element) => {
											actionTriggerRefs.current[ticket.id] = element;
										}}
									>
										<LuEllipsisVertical className="size-4" />
									</Button>
									<Dropdown.Popover className="min-w-44 rounded-xl border-thin border-default bg-surface-overlay p-1 shadow-raised">
										<Dropdown.Menu
											aria-label={t("MyTickets.ticketActions")}
											className="flex flex-col gap-0.5"
											onAction={(key) => {
												if (key === "qr") {
													setQrTicket(ticket);
												} else if (key === "cancel") {
													setCancelTicket(ticket);
													setCancelError(null);
												}
											}}
										>
											<Dropdown.Item
												id="qr"
												className={`${DROPDOWN_ITEM_CLASS} text-default`}
											>
												{t("MyTickets.showQr")}
											</Dropdown.Item>
											{ticket.canCancel && (
												<Dropdown.Item
													id="cancel"
													className={`${DROPDOWN_ITEM_CLASS} text-danger`}
												>
													{t("MyTickets.cancelTicket")}
												</Dropdown.Item>
											)}
										</Dropdown.Menu>
									</Dropdown.Popover>
								</Dropdown>
							</div>
						</li>
					))}
				</ul>
			</ResultsState>

			<div className="mt-4 flex justify-center">
				<Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
			</div>
			<TicketQrModal ticket={qrTicket} onClose={() => setQrTicket(null)} />
			{Boolean(selectedEvent) &&
				(eventLoading || eventError ? (
					<EventModalMessage
						isOpen
						onOpenChange={(open) => !open && closeEventModal()}
						label={eventError ?? t("MyTickets.loadingEvent")}
					>
						{eventLoading ? (
							<p className="text-secondary">{t("MyTickets.loadingEvent")}</p>
						) : (
							<Alert variant="danger">{eventError}</Alert>
						)}
					</EventModalMessage>
				) : event ? (
					<EventDetailsModal
						event={event}
						isOpen
						onOpenChange={(open) => !open && closeEventModal()}
					/>
				) : null)}
			<CancelTicketModal
				ticket={cancelTicket}
				isCancelling={isCancelling}
				errorMessage={cancelErrorMessage}
				onClose={closeCancelDialog}
				onConfirm={confirmCancelTicket}
			/>
		</section>
	);
};

export default MyTickets;
