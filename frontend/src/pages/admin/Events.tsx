import { useState, useEffect } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { Table } from "@heroui/react";
import { EventCoverImage } from "@/components/events/EventCoverImage";
import { Avatar, Chip, Alert, Button, Pagination, ResultsState, Tabs } from "@/components/ui";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { statusMap } from "@/components/layout/dashboard/constants";
import { formatDate } from "@/utils/formatDate";
import formatPrice from "@/utils/formatPrice";
import { useLanguage } from "@/hooks/language/useLanguage";
import {
	fetchAdminEvents,
	approveAdminEvent,
	rejectAdminEvent,
	suspendAdminEvent,
	restoreAdminEvent,
} from "@/services/adminEventService";
import { RejectEventModal } from "@/components/admin/events/RejectEventModal";
import { SuspendEventModal } from "@/components/admin/events/SuspendEventModal";
import { EventDetailsModal } from "@/components/admin/events/EventDetailsModal";
import type { AdminEventDetail, EventStatus } from "@/types";

export type ResultTypes = "results" | "loading" | "error" | "empty";

export const Events = () => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const limit = 10;

	const [currentPage, setCurrentPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [totalEvents, setTotalEvents] = useState(0);
	const [activeTab, setActiveTab] = useState<string>("all");
	const [refreshKey, setRefreshKey] = useState(0);

	const [events, setEvents] = useState<AdminEventDetail[]>([]);
	const [resultsStatus, setResultsStatus] = useState<ResultTypes>("loading");
	const [actionError, setActionError] = useState<string | null>(null);
	const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

	const [eventForView, setEventForView] = useState<AdminEventDetail | null>(null);
	const [eventForReject, setEventForReject] = useState<AdminEventDetail | null>(null);
	const [eventForSuspend, setEventForSuspend] = useState<AdminEventDetail | null>(null);
	const [isSubmittingReject, setIsSubmittingReject] = useState(false);
	const [isSubmittingSuspend, setIsSubmittingSuspend] = useState(false);

	useEffect(() => {
		let cancelled = false;

		const loadEvents = async () => {
			setResultsStatus("loading");
			setActionError(null);
			try {
				const data = await fetchAdminEvents({
					page: currentPage,
					limit,
					status: activeTab === "all" ? undefined : (activeTab as EventStatus),
				});
				if (cancelled) {
					return;
				}
				if (data.events.length === 0 && currentPage > 1 && data.totalPages > 0) {
					setCurrentPage(data.totalPages);
					return;
				}
				setEvents(data.events);
				setTotalPages(data.totalPages);
				setTotalEvents(data.totalEvents);
				setResultsStatus(data.events.length === 0 ? "empty" : "results");
			} catch {
				if (cancelled) {
					return;
				}
				setResultsStatus("error");
			}
		};

		loadEvents();

		return () => {
			cancelled = true;
		};
	}, [currentPage, activeTab, refreshKey]);

	const handleApprove = async (id: string) => {
		try {
			setActionLoadingId(id);
			setActionError(null);
			await approveAdminEvent(id);
			setRefreshKey((prev) => prev + 1);
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("AdminEvents.errorActionFailed"));
			} else {
				setActionError(t("AdminEvents.errorActionFailed"));
			}
		} finally {
			setActionLoadingId(null);
		}
	};

	const handleConfirmReject = async (id: string, reason: string) => {
		try {
			setIsSubmittingReject(true);
			setActionError(null);
			await rejectAdminEvent(id, reason);
			setEventForReject(null);
			setRefreshKey((prev) => prev + 1);
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("AdminEvents.errorActionFailed"));
			} else {
				setActionError(t("AdminEvents.errorActionFailed"));
			}
		} finally {
			setIsSubmittingReject(false);
		}
	};

	const handleConfirmSuspend = async (id: string) => {
		try {
			setIsSubmittingSuspend(true);
			setActionError(null);
			await suspendAdminEvent(id);
			setEventForSuspend(null);
			setRefreshKey((prev) => prev + 1);
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("AdminEvents.errorActionFailed"));
			} else {
				setActionError(t("AdminEvents.errorActionFailed"));
			}
		} finally {
			setIsSubmittingSuspend(false);
		}
	};

	const handleRestore = async (id: string) => {
		try {
			setActionLoadingId(id);
			setActionError(null);
			await restoreAdminEvent(id);
			setRefreshKey((prev) => prev + 1);
		} catch (err) {
			if (axios.isAxiosError(err)) {
				setActionError(err.response?.data?.message || t("AdminEvents.errorActionFailed"));
			} else {
				setActionError(t("AdminEvents.errorActionFailed"));
			}
		} finally {
			setActionLoadingId(null);
		}
	};

	const statusTabs = [
		{ id: "all", label: t("MyEvents.tabAll") },
		{ id: "pending", label: t("MyEvents.tabPending") },
		{ id: "approved", label: t("MyEvents.tabApproved") },
		{ id: "published", label: t("MyEvents.tabPublished") },
		{ id: "rejected", label: t("MyEvents.tabRejected") },
		{ id: "suspended", label: t("MyEvents.tabSuspended") },
		{ id: "draft", label: t("MyEvents.tabDraft") },
		{ id: "completed", label: t("MyEvents.tabCompleted") },
	];

	return (
		<>
			<PageHeader
				badge={t("AdminEvents.badge")}
				title={t("AdminEvents.title")}
				subtitle={t("AdminEvents.subtitle")}
			/>

			{actionError && (
				<Alert
					variant="danger"
					title={t("AdminEvents.errorActionFailed")}
					onClose={() => setActionError(null)}
					className="mb-6"
				>
					{actionError}
				</Alert>
			)}

			<Tabs
				items={statusTabs}
				selectedKey={activeTab}
				onSelectionChange={(key) => {
					setActiveTab(String(key));
					setCurrentPage(1);
				}}
				variant="default"
				className="mb-8 md:max-w-160"
			/>

			<ResultsState
				loading={resultsStatus === "loading"}
				error={
					resultsStatus === "error" ? { message: t("AdminEvents.errorLoadFailed") } : null
				}
				isEmpty={
					resultsStatus === "empty" || (resultsStatus === "results" && totalEvents === 0)
				}
				emptyMessage={t("AdminEvents.emptyMessage")}
				layout="list"
				skeletonCount={limit}
				skeletonClassName="h-16 min-w-full bg-surface-raised"
			>
				<div className="hidden md:block">
					<Table>
						<Table.ScrollContainer>
							<Table.Content aria-label={t("AdminEvents.tableAria")}>
								<Table.Header className="bg-surface-raised">
									<Table.Column isRowHeader>
										{t("AdminEvents.tableEvent")}
									</Table.Column>
									<Table.Column>{t("AdminEvents.tableOrganizer")}</Table.Column>
									<Table.Column>{t("AdminEvents.tableStatus")}</Table.Column>
									<Table.Column>{t("AdminEvents.tableDate")}</Table.Column>
									<Table.Column>
										{t("AdminEvents.tablePriceTickets")}
									</Table.Column>
									<Table.Column>{t("AdminEvents.tableActions")}</Table.Column>
								</Table.Header>

								<Table.Body>
									{events.map((event) => {
										const startDate = formatDate(event.start_date, language);

										return (
											<Table.Row key={event.id}>
												<Table.Cell className="font-medium">
													<div className="flex items-center gap-3">
														{event.cover_path && (
															<EventCoverImage
																src={event.cover_path}
																isPublished={
																	event.event_status ===
																	"published"
																}
																alt={event.title}
																className="size-10 rounded-lg object-cover "
															/>
														)}
														<div className="flex flex-col min-w-0">
															<span className="font-semibold text-default truncate max-w-xs">
																{event.title}
															</span>
															{event.categories?.categorie_name && (
																<span className="text-xs text-secondary truncate">
																	{
																		event.categories
																			.categorie_name
																	}
																</span>
															)}
															{event.event_status === "rejected" &&
																event.rejection_reason && (
																	<span className="text-xs text-danger max-w-xs">
																		{t("AdminEvents.reason")}:{" "}
																		{event.rejection_reason}
																	</span>
																)}
														</div>
													</div>
												</Table.Cell>

												<Table.Cell>
													<div className="flex items-center gap-2">
														<Avatar
															name={event.users.display_name}
															src={
																event.users.avatar_path ?? undefined
															}
															size="sm"
														/>
														<div className="flex flex-col min-w-0">
															<span className="text-xs font-medium text-default truncate">
																{event.users.display_name}
															</span>
															<span className="text-[11px] text-tertiary truncate">
																{event.users.email}
															</span>
														</div>
													</div>
												</Table.Cell>

												<Table.Cell>
													<Chip
														color={statusMap[event.event_status]}
														variant="secondary"
													>
														{t(
															`DataTable.status${event.event_status.charAt(0).toUpperCase() + event.event_status.slice(1)}`,
														)}
													</Chip>
												</Table.Cell>

												<Table.Cell className="text-secondary whitespace-nowrap">
													<div className="flex flex-col">
														<span className="font-medium text-default text-xs">
															{startDate.day} {startDate.month}{" "}
															{startDate.year}
														</span>
														<span className="text-[11px] text-tertiary text-wrap truncate max-w-35">
															{event.event_location ||
																t("AdminEvents.noLocation")}
														</span>
													</div>
												</Table.Cell>

												<Table.Cell className="whitespace-nowrap">
													<div className="flex flex-col">
														<span className="font-medium text-default text-xs">
															{formatPrice(event.price, language)}
														</span>
														<span className="text-[11px] text-tertiary">
															{event.event_capacity
																? `${event.remaining_tickets ?? 0}/${event.event_capacity}`
																: t("AdminEvents.unlimited")}
														</span>
													</div>
												</Table.Cell>

												<Table.Cell>
													<div className="flex items-center gap-1.5 flex-wrap">
														<Button
															variant="secondary"
															size="sm"
															onClick={() => setEventForView(event)}
														>
															{t("AdminEvents.actionView")}
														</Button>

														{event.event_status === "pending" && (
															<>
																<Button
																	variant="primary"
																	size="sm"
																	isPending={
																		actionLoadingId === event.id
																	}
																	isDisabled={
																		actionLoadingId !== null
																	}
																	onClick={() =>
																		handleApprove(event.id)
																	}
																>
																	{t("AdminEvents.actionApprove")}
																</Button>
																<Button
																	variant="danger"
																	size="sm"
																	isDisabled={
																		actionLoadingId !== null
																	}
																	onClick={() =>
																		setEventForReject(event)
																	}
																>
																	{t("AdminEvents.actionReject")}
																</Button>
															</>
														)}

														{(event.event_status === "approved" ||
															event.event_status === "published") && (
															<Button
																variant="danger"
																size="sm"
																isDisabled={
																	actionLoadingId !== null
																}
																onClick={() =>
																	setEventForSuspend(event)
																}
															>
																{t("AdminEvents.actionSuspend")}
															</Button>
														)}

														{event.event_status === "suspended" && (
															<Button
																variant="secondary"
																size="sm"
																isPending={
																	actionLoadingId === event.id
																}
																isDisabled={
																	actionLoadingId !== null
																}
																onClick={() =>
																	handleRestore(event.id)
																}
															>
																{t("AdminEvents.actionRestore")}
															</Button>
														)}
													</div>
												</Table.Cell>
											</Table.Row>
										);
									})}
								</Table.Body>
							</Table.Content>
						</Table.ScrollContainer>
					</Table>
				</div>

				<div className="flex flex-col gap-4 md:hidden">
					{events.map((event) => {
						const startDate = formatDate(event.start_date, language);

						return (
							<div
								key={event.id}
								className="rounded-xl border-thin border-default bg-surface-raised p-4 flex flex-col gap-3"
							>
								<div className="flex items-start justify-between gap-3">
									<div className="flex items-center gap-3 min-w-0">
										{event.cover_path && (
											<EventCoverImage
												src={event.cover_path}
												isPublished={event.event_status === "published"}
												alt={event.title}
												className="size-12 rounded-lg object-cover "
											/>
										)}
										<div className="flex flex-col min-w-0">
											<span className="font-semibold text-default text-sm">
												{event.title}
											</span>
											<span className="text-xs text-secondary truncate">
												{event.users.display_name}
											</span>
										</div>
									</div>
									<Chip color={statusMap[event.event_status]} variant="secondary">
										{t(
											`DataTable.status${event.event_status.charAt(0).toUpperCase() + event.event_status.slice(1)}`,
										)}
									</Chip>
								</div>

								<div className="flex justify-between items-center text-xs text-secondary pt-1 border-t border-default">
									<span>
										{startDate.day} {startDate.month} {startDate.year}
									</span>
									<span className="font-medium text-default">
										{formatPrice(event.price, language)}
									</span>
								</div>

								<div className="flex items-center gap-2 pt-2 border-t border-default flex-wrap">
									<Button
										variant="secondary"
										size="sm"
										className="flex-1"
										onClick={() => setEventForView(event)}
									>
										{t("AdminEvents.actionView")}
									</Button>

									{event.event_status === "pending" && (
										<>
											<Button
												variant="primary"
												size="sm"
												className="flex-1"
												isPending={actionLoadingId === event.id}
												isDisabled={actionLoadingId !== null}
												onClick={() => handleApprove(event.id)}
											>
												{t("AdminEvents.actionApprove")}
											</Button>
											<Button
												variant="danger"
												size="sm"
												className="flex-1"
												isDisabled={actionLoadingId !== null}
												onClick={() => setEventForReject(event)}
											>
												{t("AdminEvents.actionReject")}
											</Button>
										</>
									)}

									{(event.event_status === "approved" ||
										event.event_status === "published") && (
										<Button
											variant="danger"
											size="sm"
											className="flex-1"
											isDisabled={actionLoadingId !== null}
											onClick={() => setEventForSuspend(event)}
										>
											{t("AdminEvents.actionSuspend")}
										</Button>
									)}

									{event.event_status === "suspended" && (
										<Button
											variant="secondary"
											size="sm"
											className="flex-1"
											isPending={actionLoadingId === event.id}
											isDisabled={actionLoadingId !== null}
											onClick={() => handleRestore(event.id)}
										>
											{t("AdminEvents.actionRestore")}
										</Button>
									)}
								</div>
							</div>
						);
					})}
				</div>
			</ResultsState>

			{totalPages > 1 && (
				<Pagination
					page={currentPage}
					totalPages={totalPages}
					onPageChange={setCurrentPage}
					size="md"
					radius="md"
					variant="primary"
					className="mt-10 mx-auto"
				/>
			)}

			<EventDetailsModal event={eventForView} onClose={() => setEventForView(null)} />

			<RejectEventModal
				key={eventForReject?.id}
				event={eventForReject}
				isSubmitting={isSubmittingReject}
				onClose={() => setEventForReject(null)}
				onConfirm={handleConfirmReject}
			/>

			<SuspendEventModal
				event={eventForSuspend}
				isSubmitting={isSubmittingSuspend}
				onClose={() => setEventForSuspend(null)}
				onConfirm={handleConfirmSuspend}
			/>
		</>
	);
};

export default Events;
