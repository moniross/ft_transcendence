import { useCallback, useEffect, useRef, useState } from "react";
import { Spinner } from "@heroui/react";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import { LuHouse } from "react-icons/lu";
import { useLocation, useSearchParams } from "react-router-dom";

import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { EventModalMessage } from "@/components/events/EventModalMessage";
import { Breadcrumbs, ResultsState } from "@/components/ui";
import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeBenefits } from "@/components/home/HomeBenefits";
import { HomeCategories } from "@/components/home/HomeCategories";
import { HomeEventTabs } from "@/components/home/HomeEventTabs";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeHowItWorks } from "@/components/home/HomeHowItWorks";
import { HomeOrganizerBanner } from "@/components/home/HomeOrganizerBanner";
import { HomeSearch } from "@/components/home/HomeSearch";
import {
	hasActiveEventFilters,
	useEventDetails,
	useEventFilters,
	useEventPage,
	useAuth,
} from "@/hooks";
import type { EventFilterState } from "@/hooks";
import { useHomeSectionScroll } from "@/hooks/useHomeSectionScroll";
import { cancelCheckoutSession } from "@/services/checkoutService";
import type { EventFilters } from "@/types";
import { readPageParam, setOrDeleteParam } from "@/utils/searchParams";
import { uuidSchema } from "@/validations/globalValidation";

const UPCOMING_EVENTS_FILTERS: EventFilters = { upcoming: true };
const HOME_SECTION_IDS = ["events", "about", "how-it-works"] as const;

const readCategoryIdParam = (params: URLSearchParams) => {
	const parsed = uuidSchema.safeParse(params.get("categoryId"));
	return parsed.success ? parsed.data : undefined;
};

export const Home = () => {
	const { t } = useTranslation();
	const { events, loading, error, refetch } = useEventPage(UPCOMING_EVENTS_FILTERS, 1, 10);
	const [randomValue] = useState(() => Math.random());
	const { hash } = useLocation();
	const [searchParams] = useSearchParams();
	const categoryId = readCategoryIdParam(searchParams);
	const page = readPageParam(searchParams);
	const [tabsResetKey, setTabsResetKey] = useState(0);
	const [tabsSettled, setTabsSettled] = useState(false);
	const handleTabsSettled = useCallback(() => setTabsSettled(true), []);
	const [cardsMounted, setCardsMounted] = useState(false);
	useEffect(() => {
		if (loading || !tabsSettled) {
			return;
		}
		const frame = window.requestAnimationFrame(() => setCardsMounted(true));
		return () => window.cancelAnimationFrame(frame);
	}, [loading, tabsSettled]);
	const filters = useEventFilters();
	const commitParams = filters.commitParams;

	useEffect(() => {
		if (!hash) {
			return;
		}
		const target = document.getElementById(hash.slice(1));
		target?.scrollIntoView({ behavior: "smooth" });
	}, [hash]);
	const eventId = searchParams.get("event") ?? undefined;
	const checkout = searchParams.get("checkout");
	const checkoutSessionId = searchParams.get("session_id") ?? undefined;
	const checkoutTicketId = searchParams.get("ticket_id") ?? undefined;
	const {
		event,
		loading: eventLoading,
		error: eventError,
		notFound: eventNotFound,
		refetch: refetchEvent,
	} = useEventDetails(eventId);
	const { user, isAuthenticated, isLoading: authLoading } = useAuth();
	const cancelledTicketHandled = useRef<string | null>(null);

	useEffect(() => {
		if (checkout !== "cancelled" || !checkoutTicketId || authLoading) {
			return;
		}
		if (!event) {
			return;
		}
		if (!isAuthenticated || user?.user_role !== "USER") {
			return;
		}
		if (cancelledTicketHandled.current === checkoutTicketId) {
			return;
		}
		cancelledTicketHandled.current = checkoutTicketId;
		void (async () => {
			try {
				await cancelCheckoutSession(checkoutTicketId);
			} catch (error) {
				const status = isAxiosError(error) ? error.response?.status : undefined;
				if (status === undefined || status >= 500) {
					cancelledTicketHandled.current = null;
				}
			}
			await refetchEvent();
		})();
	}, [
		authLoading,
		checkout,
		checkoutTicketId,
		event,
		isAuthenticated,
		refetchEvent,
		user?.user_role,
	]);

	const clearEventParams = useCallback(() => {
		commitParams((params) => {
			params.delete("event");
			params.delete("checkout");
			params.delete("session_id");
			params.delete("ticket_id");
		});
	}, [commitParams]);

	const handlePageChange = useCallback(
		(nextPage: number) => {
			commitParams((params) => {
				setOrDeleteParam(params, "page", nextPage > 1 ? nextPage : undefined);
			});
		},
		[commitParams],
	);

	const handleFilterChange = useCallback(
		<K extends keyof EventFilterState>(key: K, value: EventFilterState[K]) => {
			filters.setFilter(key, value);
			handlePageChange(1);
		},
		[filters, handlePageChange],
	);

	const handleCategorySelect = useCallback(
		(nextCategoryId?: string) => {
			commitParams((params) => {
				setOrDeleteParam(params, "categoryId", nextCategoryId);
				params.delete("page");
			});
		},
		[commitParams],
	);

	const handleClearAll = useCallback(() => {
		filters.reset();
		setTabsResetKey((key) => key + 1);
		commitParams((params) => {
			params.delete("categoryId");
			params.delete("page");
		});
	}, [commitParams, filters]);

	const { activeSectionDepth, scrollToSection } = useHomeSectionScroll(HOME_SECTION_IDS);

	const scrollToEvents = useCallback(() => {
		scrollToSection("events");
	}, [scrollToSection]);

	const homeBreadcrumbs = [
		{
			id: "home",
			label: (
				<span className="inline-flex items-center gap-1.5 font-medium text-default">
					<LuHouse className="size-3.5 text-primary" />
					{t("Navbar.discover")}
				</span>
			),
			onClick: () => scrollToSection(),
		},
		{
			id: "events",
			label: t("Navbar.events"),
			onClick: () => scrollToSection("events"),
		},
		{
			id: "about",
			label: t("Navbar.about"),
			onClick: () => scrollToSection("about"),
		},
		{
			id: "how-it-works",
			label: t("Navbar.howItWorks"),
			onClick: () => scrollToSection("how-it-works"),
		},
	];

	const visibleBreadcrumbs = homeBreadcrumbs.slice(0, activeSectionDepth + 1);

	const hasActiveFilters = hasActiveEventFilters(filters.state, filters.dateExplicit, categoryId);

	const featuredEvent =
		!error && events.length > 0 ? events[Math.floor(randomValue * events.length)] : null;

	return (
		<>
			<div className="max-w-page mx-auto flex w-full flex-col gap-16 px-4 pt-4 pb-12 md:gap-20 md:pt-6 md:pb-16">
				<div className="sticky top-[4.25rem] z-20 -mb-12 w-fit max-w-full overflow-x-auto rounded-full bg-surface/35 px-3.5 py-1.5 backdrop-blur-md transition-all md:-mb-14">
					<Breadcrumbs
						items={visibleBreadcrumbs}
						allowLastClick
						aria-label={t("Navbar.primaryNavigation")}
						className="flex-nowrap whitespace-nowrap text-xs sm:text-sm"
					/>
				</div>
				<div className="flex flex-col gap-6 md:gap-8">
					<HomeHero
						event={featuredEvent}
						loading={loading}
						error={error}
						onRetry={refetch}
						search={
							<HomeSearch
								state={filters.state}
								dateExplicit={filters.dateExplicit}
								hasActiveFilters={hasActiveFilters}
								onChange={handleFilterChange}
								onClear={handleClearAll}
								onSubmit={scrollToEvents}
							/>
						}
					/>
					<div id="events" className="flex scroll-mt-28 flex-col gap-4 md:gap-5">
						<HomeCategories selectedId={categoryId} onSelect={handleCategorySelect} />
						<HomeEventTabs
							key={tabsResetKey}
							categoryId={categoryId}
							advancedFilters={filters.filters}
							allDatesSelected={
								filters.dateExplicit && filters.state.date.kind === "any"
							}
							onClearDateRange={filters.clearDateFilter}
							page={page}
							onPageChange={handlePageChange}
							onPaginate={scrollToEvents}
							onFirstSettled={handleTabsSettled}
						/>
					</div>
				</div>
				<HomeAbout />
				<HomeHowItWorks />
				<HomeBenefits />
				<HomeOrganizerBanner />
			</div>
			{eventId &&
				cardsMounted &&
				(eventLoading || eventError || !event ? (
					<EventModalMessage
						isOpen
						onOpenChange={(isOpen) => !isOpen && clearEventParams()}
						label={eventLoading ? t("Home.loadingEvent") : t("Home.eventUnavailable")}
					>
						<ResultsState
							loading={eventLoading}
							loadingFallback={
								<div className="flex min-h-24 items-center justify-center">
									<Spinner size="lg" aria-label={t("Home.loadingEvent")} />
								</div>
							}
							error={eventError && !eventNotFound ? eventError : null}
							isEmpty={!event}
							emptyMessage={t("Home.eventUnavailable")}
							onRetry={refetchEvent}
						>
							{null}
						</ResultsState>
					</EventModalMessage>
				) : (
					<EventDetailsModal
						isOpen
						onOpenChange={(isOpen) => !isOpen && clearEventParams()}
						event={event}
						cancelledCheckout={checkout === "cancelled"}
						checkoutSessionId={checkout === "success" ? checkoutSessionId : undefined}
					/>
				))}
		</>
	);
};

export default Home;
