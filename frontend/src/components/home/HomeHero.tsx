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
			className="h-full min-h-72 gap-2 rounded-lg border-thin border-secondary text-start lg:min-h-104"
		>
			<EventCard.Header showCategory={false} />
			<EventCard.Content compact className="mt-auto" />
			<EventCard.Footer variant="location" className="mb-3 lg:mb-4" />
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
			<div className="pointer-events-none absolute inset-0 -z-10 rounded-lg">
				<div className="absolute -inset-s-24 -top-24 size-80 rounded-full bg-primary/18 blur-3xl" />
				<div className="absolute inset-e-1/3 -bottom-32 size-72 rounded-full bg-highlight/10 blur-3xl" />
			</div>

			<div className="grid grid-cols-1 items-center gap-6 p-4 sm:p-6 lg:min-h-120 lg:grid-cols-2">
				<div className="flex flex-col justify-center gap-4 py-4 text-start sm:gap-6 lg:py-8">
					<Chip radius="full" className="w-fit">
						{t("Navbar.brandName")}
					</Chip>

					<h1 className="wrap-anywhere font-display text-4xl leading-tight font-bold tracking-tight text-default rtl:tracking-normal sm:text-7xl">
						{t("HomeHero.titleStart")}{" "}
						<span className="text-primary">{t("HomeHero.titleEmphasis")}</span>
						{titleEnd && ` ${titleEnd}`}
					</h1>

					<p className="max-w-md text-md text-secondary lg:text-lg">
						{t("Footer.tagline")}
					</p>

					{search}
				</div>
				<ResultsState
					loading={loading}
					error={error}
					isEmpty={!event}
					emptyMessage={t("Home.eventsEmpty")}
					skeletonClassName="h-72 w-full max-w-none lg:h-104"
					onRetry={onRetry}
				>
					{event && <RandomEventCard event={event} />}
				</ResultsState>
			</div>
		</section>
	);
};

export default HomeHero;
