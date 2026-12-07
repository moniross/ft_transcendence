import { useState } from "react";
import { Card } from "@heroui/react";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { LuArrowRight, LuCalendarDays, LuClock, LuTicket, LuUsers } from "react-icons/lu";
import { Link } from "react-router-dom";

import { DashboardSystemStatus } from "@/components/admin/DashboardSystemStatus";
import { PlatformActivityChart } from "@/components/admin/PlatformActivityChart";
import { EventCoverImage } from "@/components/events/EventCoverImage";
import { PageHeader } from "@/components/layout/dashboard/PageHeader";
import { DashboardStatCard } from "@/components/layout/dashboard/DashboardStatCard";
import { statusMap } from "@/components/layout/dashboard/constants";
import { Alert, Button, Chip, ResultsState } from "@/components/ui";
import { buttonStyles } from "@/components/ui/Button/buttonStyles";
import { ROUTES } from "@/constants";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchAdminDashboard } from "@/services/adminDashboardService";
import type { DashboardRange } from "@/types/adminDashboard.types";
import { getApiErrorMessage } from "@/utils/apiError";

const ranges: DashboardRange[] = ["7d", "30d", "90d"];
const panelClass =
	"min-w-0 rounded-xl border-thin border-default bg-surface-raised p-5 shadow-raised";

export const AdminDashboard = () => {
	const { t, i18n } = useTranslation();
	const { user } = useAuth();
	const [range, setRange] = useState<DashboardRange>("7d");
	const { data, error, isFetching, isError, refetch } = useQuery({
		queryKey: ["admin-dashboard", user?.id, range],
		queryFn: ({ signal }) => fetchAdminDashboard(range, signal),
		gcTime: 0,
		retry: false,
	});
	const dashboard = isError ? undefined : data;
	const number = new Intl.NumberFormat(i18n.language);
	const dailyActivity = dashboard?.platformActivity?.daily ?? [];
	const recentEvents = dashboard?.recentEvents ?? [];
	const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" });
	const cards = [
		{
			label: "totalUsers",
			value: dashboard?.overview.totalUsers,
			icon: LuUsers,
			color: "bg-primary-secondary text-icon-primary",
		},
		{
			label: "totalEvents",
			value: dashboard?.overview.totalEvents,
			icon: LuCalendarDays,
			color: "bg-success-secondary text-icon-success",
		},
		{
			label: "pendingReview",
			value: dashboard?.overview.pendingEvents,
			icon: LuClock,
			color: "bg-warning-secondary text-icon-warning",
		},
		{
			label: "validTickets",
			value: dashboard?.overview.tickets.totalValidReservations,
			icon: LuTicket,
			color: "bg-primary-secondary text-icon-primary",
		},
	];
	const actions = [
		{ label: "manageEvents", to: ROUTES.ADMIN_EVENTS },
		{ label: "manageUsers", to: ROUTES.ADMIN_USERS },
		{ label: "viewSystemStatus", to: ROUTES.SYSTEM_STATUS },
	];

	return (
		<div className="flex min-w-0 flex-col gap-6 text-start">
			<PageHeader
				badge={t("AdminDashboard.badge")}
				title={t("AdminDashboard.title")}
				subtitle={t("AdminDashboard.description")}
			>
				<Link
					to={ROUTES.ADMIN_EVENTS}
					className={buttonStyles({ variant: "primary", size: "md" })}
				>
					<LuClock className="size-4" />
					{t("AdminDashboard.reviewPending")}
				</Link>
			</PageHeader>

			{isError && (
				<Alert variant="danger" title={t("AdminDashboard.loadError")}>
					<div className="flex flex-wrap items-center gap-3">
						<p>{getApiErrorMessage(error, t("AdminDashboard.loadErrorDescription"))}</p>
						<Button
							variant="secondary"
							size="sm"
							isDisabled={isFetching}
							onPress={() => void refetch()}
						>
							{t("AdminDashboard.retry")}
						</Button>
					</div>
				</Alert>
			)}
			<section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
				{cards.map(({ label, value, icon, color }) => (
					<DashboardStatCard
						key={label}
						label={t(`AdminDashboard.${label}`)}
						value={
							value === undefined
								? t("SystemStatus.notAvailable")
								: number.format(value)
						}
						icon={icon}
						iconClass={color}
						isLoading={isFetching}
					/>
				))}
			</section>

			<div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
				<div className="flex min-w-0 flex-col gap-6">
					<Card className={panelClass}>
						<Card.Header className="flex-row flex-wrap items-start justify-between gap-4 p-0">
							<div>
								<Card.Title className="font-display text-lg font-bold">
									{t("AdminDashboard.activityTitle")}
								</Card.Title>
								<Card.Description className="mt-1 text-sm text-secondary">
									{t("AdminDashboard.activityDescription")}
								</Card.Description>
							</div>
							<div className="flex flex-wrap gap-1">
								{ranges.map((option) => (
									<Button
										key={option}
										size="sm"
										variant={range === option ? "primary" : "tertiary"}
										onPress={() => setRange(option)}
									>
										{t(`AdminDashboard.range${option}`)}
									</Button>
								))}
							</div>
						</Card.Header>
						<Card.Content className="min-w-0 p-0 pt-5">
							<ResultsState
								loading={isFetching}
								isEmpty={dailyActivity.length === 0}
								emptyMessage={t("AdminDashboard.activityUnavailable")}
								skeletonClassName="h-64 w-full rounded-md bg-surface-sunken"
							>
								<PlatformActivityChart daily={dailyActivity} />
							</ResultsState>
						</Card.Content>
					</Card>

					<Card className={panelClass}>
						<Card.Header className="flex-row flex-wrap items-center justify-between gap-3 p-0">
							<div>
								<Card.Title className="font-display text-lg font-bold">
									{t("AdminDashboard.recentEvents")}
								</Card.Title>
								<Card.Description className="mt-1 text-sm text-secondary">
									{t("AdminDashboard.recentEventsDescription")}
								</Card.Description>
							</div>
							<Link
								to={ROUTES.ADMIN_EVENTS}
								className={buttonStyles({
									variant: "ghost-soft",
									size: "sm",
									className: "text-primary",
								})}
							>
								{t("AdminDashboard.viewAll")}
								<LuArrowRight className="size-4 rtl:rotate-180" />
							</Link>
						</Card.Header>
						<Card.Content className="p-0 pt-4">
							<ResultsState
								loading={isFetching}
								isEmpty={recentEvents.length === 0}
								emptyMessage={t(
									dashboard?.recentEvents
										? "AdminDashboard.noRecentEvents"
										: "AdminDashboard.eventsUnavailable",
								)}
								skeletonClassName="h-48 w-full rounded-md bg-surface-sunken"
							>
								<ul className="divide-y divide-default">
									{recentEvents.map((event) => (
										<li
											key={event.id}
											className="flex flex-wrap items-center gap-3 py-4"
										>
											<div className="flex min-w-0 flex-1 items-center gap-3">
												<div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary-secondary text-icon-primary">
													<LuCalendarDays className="size-5" />
													{event.coverPath && (
														<EventCoverImage
															src={event.coverPath}
															isPublished={
																event.status === "published"
															}
															alt=""
															loading="lazy"
															className="absolute inset-0 size-full object-cover"
															onError={(e) => {
																e.currentTarget.hidden = true;
															}}
														/>
													)}
												</div>
												<div className="min-w-0 flex-1">
													<p
														dir="auto"
														className="text-sm font-semibold text-default"
													>
														{event.title}
													</p>
													<time
														dateTime={event.startDate}
														className="mt-1 block text-xs text-secondary"
													>
														{date.format(new Date(event.startDate))}
													</time>
													<p className="mt-1 text-xs text-secondary">
														{t("AdminDashboard.eventTickets", {
															value: number.format(event.ticketCount),
														})}
													</p>
												</div>
											</div>
											<Chip
												color={statusMap[event.status]}
												variant="soft"
												size="sm"
											>
												{t(
													`DataTable.status${event.status.charAt(0).toUpperCase()}${event.status.slice(1)}`,
												)}
											</Chip>
										</li>
									))}
								</ul>
							</ResultsState>
						</Card.Content>
					</Card>
				</div>

				<div className="flex min-w-0 flex-col gap-6">
					<Card className={panelClass}>
						<Card.Header className="p-0">
							<Card.Title className="font-display text-lg font-bold">
								{t("AdminDashboard.quickActions")}
							</Card.Title>
						</Card.Header>
						<Card.Content className="flex flex-col gap-2 p-0 pt-4">
							{actions.map(({ label, to }) => (
								<Link
									key={to}
									to={to}
									className={buttonStyles({
										variant: "tertiary",
										className:
											"h-auto min-h-11 w-full justify-between gap-3 whitespace-normal py-3 text-start text-sm",
									})}
								>
									{t(`AdminDashboard.${label}`)}
									<LuArrowRight className="size-4 shrink-0 rtl:rotate-180" />
								</Link>
							))}
						</Card.Content>
					</Card>
					<DashboardSystemStatus />
				</div>
			</div>
		</div>
	);
};

export default AdminDashboard;
