import { useCallback, useState } from "react";
import { Modal } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { EventDetailsModal } from "@/components/events/EventDetailsModal";
import { EventModalMessage } from "@/components/events/EventModalMessage";
import { Alert } from "@/components/ui";
import { HomeBenefits } from "@/components/home/HomeBenefits";
import { HomeCategories } from "@/components/home/HomeCategories";
import { HomeEventTabs } from "@/components/home/HomeEventTabs";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeOrganizerBanner } from "@/components/home/HomeOrganizerBanner";
import { HomeSearch } from "@/components/home/HomeSearch";
import { useEventDetails, useEventFilters, useEventPage } from "@/hooks";
import type { EventFilters } from "@/types";

const UPCOMING_EVENTS_FILTERS: EventFilters = { upcoming: true };

export const Home = () => {
	const { t } = useTranslation();
	const { events, loading, error } = useEventPage(UPCOMING_EVENTS_FILTERS, 1, 10);
	const [randomValue] = useState(() => Math.random());
	const [categoryId, setCategoryId] = useState<string>();
	const [searchParams, setSearchParams] = useSearchParams();
	const eventId = searchParams.get("event") ?? undefined;
	const checkout = searchParams.get("checkout");
	const checkoutSessionId = searchParams.get("session_id") ?? undefined;
	const { event, loading: eventLoading, error: eventError } = useEventDetails(eventId);
	const filters = useEventFilters();

	const clearEventParams = useCallback(() => {
		const nextParams = new URLSearchParams(searchParams);
		nextParams.delete("event");
		nextParams.delete("checkout");
		nextParams.delete("session_id");
		setSearchParams(nextParams, { replace: true });
	}, [searchParams, setSearchParams]);

	const RandomEvent =
		!error && events.length > 0 ? events[Math.floor(randomValue * events.length)] : null;

	return (
		<>
			<div className="max-w-page mx-auto flex flex-col w-full gap-12 px-4 py-12">
				<HomeHero
					event={RandomEvent}
					loading={loading}
					search={
						<HomeSearch
							state={filters.state}
							onChange={filters.setFilter}
							onClear={filters.reset}
						/>
					}
				/>
				<HomeCategories selectedId={categoryId} onSelect={setCategoryId} />
				<HomeEventTabs
					categoryId={categoryId}
					advancedFilters={filters.filters}
					onClearDateRange={() => filters.setFilter("date", { kind: "any" })}
				/>
				<HomeBenefits />
				<HomeOrganizerBanner />
			</div>
			{eventId && (
				<Modal isOpen onOpenChange={(isOpen) => !isOpen && clearEventParams()}>
					{eventLoading ? (
						<EventModalMessage label={eventError ?? t("Home.loadingEvent")}>
							<p className="text-secondary">{t("Home.loadingEvent")}</p>
						</EventModalMessage>
					) : eventError ? (
						<EventModalMessage label={eventError ?? t("Home.loadingEvent")}>
							<Alert variant="danger">{eventError}</Alert>
						</EventModalMessage>
					) : event ? (
						<EventDetailsModal
							event={event}
							cancelledCheckout={checkout === "cancelled"}
							checkoutSessionId={
								checkout === "success" ? checkoutSessionId : undefined
							}
						/>
					) : null}
				</Modal>
			)}
		</>
	);
};

export default Home;
