import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import dayjs from "dayjs";
import isoWeek from "dayjs/plugin/isoWeek";
dayjs.extend(isoWeek);

import { EventCard } from "@/components/events/EventCard";
import { Pagination, ResultsState, Tabs, type TabItem } from "@/components/ui";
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
	onClearDateRange?: () => void;
}

export const HomeEventTabs = ({
	categoryId,
	advancedFilters,
	onClearDateRange,
}: HomeEventTabsProps) => {
	const { t } = useTranslation();
	const [activeTab, setActiveTab] = useState<EventTab>("all");
	const filterKey = JSON.stringify({
		activeTab,
		categoryId,
		advancedFilters: advancedFilters ?? {},
	});

	const [paginationState, setPaginationState] = useState({
		key: filterKey,
		page: 1,
	});

	// reset to page 1 if the filters differ.
	const page = paginationState.key === filterKey ? paginationState.page : 1;
	const setPage = (page: number) => {
		setPaginationState({ key: filterKey, page });
	};
	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		setPaginationState({ key: filterKey, page: 1 });
	}, [filterKey]);

	const tabFilters = useMemo(() => getTabFilters(activeTab, categoryId), [activeTab, categoryId]);
	const filters = useMemo<EventFilters>(() => {
		const defined = Object.fromEntries(
			Object.entries(advancedFilters ?? {}).filter(([, value]) => value !== undefined),
		) as EventFilters;
		const hasCustomRange = Boolean(defined.from || defined.to);
		if (hasCustomRange) {
			return {
				...tabFilters,
				...defined,
				upcoming: undefined,
				from: defined.from,
				to: defined.to,
				categoryId: defined.categoryId ?? categoryId,
				sort: defined.sort ?? tabFilters.sort,
			};
		}
		return {
			...tabFilters,
			...defined,
			from: defined.from ?? tabFilters.from,
			to: defined.to ?? tabFilters.to,
			categoryId: defined.categoryId ?? categoryId,
			sort: defined.sort ?? tabFilters.sort,
		};
	}, [tabFilters, advancedFilters, categoryId]);
	const { events, meta: pagination, loading, error, refetch } = useEventPage(filters, page, 6);

	const tabs: TabItem[] = [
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
						label={t("HomeEventTabs.label")}
						variant="default"
						size="lg"
						fitContent
						items={tabs}
						selectedKey={activeTab}
						onSelectionChange={(key) => {
							setActiveTab(String(key) as EventTab);
							onClearDateRange?.();
						}}
						className="max-w-full"
					/>
				</div>
				<div className="hidden lg:block lg:flex-1" />
			</div>
			<ResultsState
				loading={loading}
				error={error ? { message: t("Home.eventsError") } : null}
				isEmpty={events.length === 0}
				emptyMessage={t("Home.eventsEmpty")}
				layout="grid"
				skeletonClassName="h-100 rounded-2xl sm:h-125"
				skeletonCount={6}
				onRetry={refetch}
			>
				<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{events.map((event) => (
						<EventCard key={event.id} event={event} clickable />
					))}
				</div>
			</ResultsState>

			<div className="mt-4 flex min-h-9 items-center justify-center md:min-h-8">
				{pagination.totalPages > 1 && (
					<Pagination
						page={page}
						totalPages={pagination.totalPages}
						onPageChange={setPage}
					/>
				)}
			</div>
		</section>
	);
};

export default HomeEventTabs;
