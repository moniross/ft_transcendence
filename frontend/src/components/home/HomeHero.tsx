import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { EventCard } from "@/components/events/EventCard";
import { Chip, ResultsState } from "@/components/ui";
import type { Event } from "@/types";

interface RandomEventCardProps {
	event: Event;
}

const RandomEventCard = ({ event }: RandomEventCardProps) => {
	return (
		<EventCard.Container
			event={event}
			clickable
			size="lg"
			className="h-full min-h-48 gap-2 rounded-lg border-thin border-secondary text-start sm:min-h-56 lg:min-h-84"
		>
			<EventCard.Header showCategory={false} />
			<EventCard.Content compact className="mt-auto" />
			<EventCard.Footer variant="location" className="mb-1 sm:mb-2 lg:mb-4" />
		</EventCard.Container>
	);
};

export interface HomeHeroProps {
	event: Event | null;
	loading: boolean;
	error: string | null;
	onRetry: () => void;
	search: ReactNode;
}

export const HomeHero = ({ event, loading, error, onRetry, search }: HomeHeroProps) => {
	const { t } = useTranslation();
	const titleEnd = t("HomeHero.titleEnd");

	return (
		<section className="relative isolate rounded-lg border-thin border-default bg-surface-raised/20 shadow-raised backdrop-blur-xs">
			<div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-lg">
				<div className="absolute -inset-s-24 -top-24 size-64 rounded-full bg-primary/18 blur-3xl sm:size-80" />
				<div className="absolute inset-e-1/3 -bottom-32 size-56 rounded-full bg-highlight/10 blur-3xl sm:size-72" />
			</div>

			<div className="grid grid-cols-1 items-center gap-4 p-3.5 sm:gap-5 sm:p-5 lg:min-h-92 lg:grid-cols-2 lg:gap-6 lg:p-6">
				<div className="flex flex-col justify-center gap-2.5 py-1 text-start sm:gap-4 sm:py-2 lg:py-3">
					<Chip radius="full" className="w-fit">
						{t("Navbar.brandName")}
					</Chip>

					<h1 className="wrap-anywhere font-display text-[1.85rem] leading-[1.1] font-bold tracking-tight text-default rtl:tracking-normal sm:text-5xl lg:text-6xl">
						{t("HomeHero.titleStart")}{" "}
						<span className="text-primary">{t("HomeHero.titleEmphasis")}</span>
						{titleEnd && ` ${titleEnd}`}
					</h1>

					<p className="max-w-md text-sm leading-relaxed text-secondary sm:text-md">
						{t("Footer.tagline")}
					</p>

					{search}
				</div>
				<ResultsState
					loading={loading}
					error={error}
					isEmpty={!event}
					emptyMessage={t("Home.eventsEmpty")}
					skeletonClassName="h-48 w-full max-w-none sm:h-56 lg:h-84"
					onRetry={onRetry}
				>
					{event && <RandomEventCard event={event} />}
				</ResultsState>
			</div>
		</section>
	);
};

export default HomeHero;
