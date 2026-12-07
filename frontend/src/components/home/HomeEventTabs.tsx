import { useEffect, useMemo, useState } from "react";
import { Tabs } from "@heroui/react";
import { useTranslation } from "react-i18next";

import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);

import { EventCard } from "@/components/events/EventCard";
import { Pagination, ResultsState } from "@/components/ui";
import { useEventPage } from "@/hooks";
import type { EventFilters } from "@/types";

type EventTab = "all" | "weekend" | "week" | "today" | "month";

const getTabFilters = (tab: EventTab, categoryId?: string): EventFilters => {
	if (tab === "all") {
		return {
			upcoming: true,
			categoryId,
			sort: "start_date:asc",
		};
	}

	const now = dayjs();

	const ranges: Record<Exclude<EventTab, "all">, [dayjs.Dayjs, dayjs.Dayjs]> = {
		weekend: [now.isoWeekday(6).startOf("day"), now.isoWeekday(7).endOf("day")],
		week: [now.startOf("isoWeek"), now.endOf("isoWeek")],
		today: [now.startOf("day"), now.endOf("day")],
		month: [now.startOf("month"), now.endOf("month")],
	};

	const [from, to] = ranges[tab];

	return {
		upcoming: true,
		from: from.toISOString(), // UTC, ending with Z
		to: to.toISOString(), // UTC, ending with Z
		categoryId,
		sort: "start_date:asc",
	};
};

export interface HomeEventTabsProps {
	categoryId?: string;
	advancedFilters?: EventFilters;
	allDatesSelected?: boolean;
	onClearDateRange?: () => void;
	page: number;
	onPageChange: (page: number) => void;
	/** Called once the first page of results has loaded (or failed). */
	onFirstSettled?: () => void;
}

export const HomeEventTabs = ({
	categoryId,
	advancedFilters,
	allDatesSelected = false,
	onClearDateRange,
	page,
	onPageChange,
	onFirstSettled,
}: HomeEventTabsProps) => {
	const { t } = useTranslation();
	const [activeTab, setActiveTab] = useState<EventTab>("all");

	const tabFilters = useMemo(() => getTabFilters(activeTab, categoryId), [activeTab, categoryId]);
	const filters = useMemo<EventFilters>(() => {
		const defined = Object.fromEntries(
			Object.entries(advancedFilters ?? {}).filter(([, value]) => value !== undefined),
		) as EventFilters;
		const hasCustomRange = Boolean(defined.from || defined.to);
		const upcoming =
			hasCustomRange || (activeTab === "all" && allDatesSelected)
				? undefined
				: tabFilters.upcoming;

		const fromDate = hasCustomRange ? defined.from : tabFilters.from;
		const toDate = hasCustomRange ? defined.to : tabFilters.to;

		return {
			...tabFilters,
			...defined,
			upcoming,
			from: fromDate,
			to: toDate,
			categoryId: defined.categoryId ?? categoryId,
			sort: defined.sort ?? tabFilters.sort,
		};
	}, [tabFilters, advancedFilters, allDatesSelected, activeTab, categoryId]);
	const { events, meta: pagination, loading, error, refetch } = useEventPage(filters, page, 6);

	useEffect(() => {
		if (!loading) {
			onFirstSettled?.();
		}
	}, [loading, onFirstSettled]);

	// Out-of-range pages (e.g. a shared ?page=5 link) must fall back to the last page.
	useEffect(() => {
		if (pagination.totalPages > 0 && page > pagination.totalPages) {
			onPageChange(pagination.totalPages);
		}
	}, [page, pagination.totalPages, onPageChange]);

	const hasActiveFilters =
		Boolean(categoryId) ||
		activeTab !== "all" ||
		Object.entries(advancedFilters ?? {}).some(
			([key, value]) => key !== "sort" && value !== undefined,
		);

	const tabs = [
		{ id: "all", label: t("HomeEventTabs.allUpcoming") },
		{ id: "weekend", label: t("HomeEventTabs.thisWeekend") },
		{ id: "today", label: t("HomeEventTabs.today") },
		{ id: "week", label: t("HomeEventTabs.thisWeek") },
		{ id: "month", label: t("HomeEventTabs.thisMonth") },
	];

	return (
		<section className="flex flex-col gap-6 text-start">
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
				<div className="lg:flex-1">
					{!loading && !error && (
						<p className="text-sm text-secondary">
							{t("Home.showingEvents", { count: pagination.totalItems })}
						</p>
					)}
				</div>
				<div className="flex w-full min-w-0 justify-center lg:w-auto lg:max-w-full">
					<Tabs
						variant="secondary"
						selectedKey={activeTab}
						onSelectionChange={(key) => {
							setActiveTab(String(key) as EventTab);
							onClearDateRange?.();
							onPageChange(1);
						}}
						className="min-w-0 max-w-full w-fit"
					>
						<Tabs.ListContainer>
							<Tabs.List
								aria-label={t("HomeEventTabs.label")}
								className="max-sm:w-full max-sm:flex-wrap max-sm:justify-center"
							>
								{tabs.map(({ id, label }) => (
									<Tabs.Tab
										key={id}
										id={id}
										className="min-w-max whitespace-nowrap w-fit px-3"
									>
										{label}
										<Tabs.Indicator />
									</Tabs.Tab>
								))}
							</Tabs.List>
						</Tabs.ListContainer>
					</Tabs>
				</div>
				<div className="hidden lg:block lg:flex-1" />
			</div>
			<ResultsState
				loading={loading}
				error={error ? { message: error } : null}
				isEmpty={events.length === 0}
				emptyMessage={t(hasActiveFilters ? "Home.eventsNoResults" : "Home.eventsEmpty")}
				layout="grid"
				skeletonClassName="h-100 rounded-2xl sm:h-125"
				skeletonCount={6}
				onRetry={refetch}
			>
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
					{events.map((event) => (
						<EventCard key={event.id} event={event} clickable />
					))}
				</div>
			</ResultsState>

			<div className="flex min-h-9 items-center justify-center md:min-h-8">
				{pagination.totalPages > 1 && (
					<Pagination
						page={page}
						totalPages={pagination.totalPages}
						onPageChange={onPageChange}
						className="max-w-full max-sm:[&_[data-slot=pagination-content]]:flex-wrap max-sm:[&_[data-slot=pagination-content]]:justify-center"
					/>
				)}
			</div>
		</section>
	);
};

export default HomeEventTabs;
