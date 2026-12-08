import { useCallback, useEffect, useRef, useState } from "react";
import { Spinner } from "@heroui/react";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import { useLocation, useSearchParams } from "react-router-dom";

import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { EventModalMessage } from "@/components/events/EventModalMessage";
import { ResultsState } from "@/components/ui";
import { HomeAbout } from "@/components/home/HomeAbout";
import { HomeBenefits } from "@/components/home/HomeBenefits";
import { HomeCategories } from "@/components/home/HomeCategories";
import { HomeEventTabs } from "@/components/home/HomeEventTabs";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeHowItWorks } from "@/components/home/HomeHowItWorks";
import { HomeOrganizerBanner } from "@/components/home/HomeOrganizerBanner";
import { HomeSearch } from "@/components/home/HomeSearch";
import { useEventDetails, useEventFilters, useEventPage, useAuth } from "@/hooks";
import type { EventFilterState } from "@/hooks";
import { cancelCheckoutSession } from "@/services/checkoutService";
import type { EventFilters } from "@/types";
import { readPageParam, setOrDeleteParam } from "@/utils/searchParams";

const UPCOMING_EVENTS_FILTERS: EventFilters = { upcoming: true };

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const readCategoryIdParam = (params: URLSearchParams) => {
	const categoryId = params.get("categoryId");
	return categoryId && UUID_PATTERN.test(categoryId) ? categoryId : undefined;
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

	const featuredEvent =
		!error && events.length > 0 ? events[Math.floor(randomValue * events.length)] : null;

	return (
		<>
			<div className="max-w-page mx-auto flex w-full flex-col gap-16 px-4 py-12 md:gap-20 md:py-16">
				<HomeHero
					event={featuredEvent}
					loading={loading}
					error={error}
					onRetry={refetch}
					search={
						<HomeSearch
							state={filters.state}
							onChange={handleFilterChange}
							onClear={handleClearAll}
						/>
					}
				/>
				<HomeAbout />
				<div id="events" className="flex scroll-mt-24 flex-col gap-8">
					<HomeCategories selectedId={categoryId} onSelect={handleCategorySelect} />
					<HomeEventTabs
						key={tabsResetKey}
						categoryId={categoryId}
						advancedFilters={filters.filters}
						allDatesSelected={filters.dateExplicit && filters.state.date.kind === "any"}
						onClearDateRange={filters.clearDateFilter}
						page={page}
						onPageChange={handlePageChange}
						onFirstSettled={handleTabsSettled}
					/>
				</div>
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
							error={eventError && !eventNotFound ? { message: eventError } : null}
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
