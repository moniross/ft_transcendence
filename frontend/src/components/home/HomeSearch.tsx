import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuSlidersHorizontal } from "react-icons/lu";

import { EventFilterBar } from "@/components/events/EventFilterBar";
import { Button, SearchField } from "@/components/ui";
import type { EventFilterState } from "@/hooks";
import { countActiveBarFilters, MAX_FILTER_TEXT_LENGTH } from "@/hooks/events/useEventFilters";

export interface HomeSearchProps {
	state: EventFilterState;
	dateExplicit?: boolean;
	hasActiveFilters?: boolean;
	onChange: <K extends keyof EventFilterState>(key: K, value: EventFilterState[K]) => void;
	onClear: () => void;
	onSubmit?: () => void;
}

export const HomeSearch = ({
	state,
	dateExplicit = false,
	hasActiveFilters = true,
	onChange,
	onClear,
	onSubmit,
}: HomeSearchProps) => {
	const { t } = useTranslation();
	const filterPanelId = useId();
	const [filtersOpen, setFiltersOpen] = useState(false);
	const activeBarCount = countActiveBarFilters(state, dateExplicit);
	const filterLabel =
		activeBarCount > 0
			? `${t("EventFilters.filters")} (${activeBarCount})`
			: t("EventFilters.filters");

	const handleClear = () => {
		onClear();
		setFiltersOpen(false);
	};

	const handleSubmit = () => {
		setFiltersOpen(false);
		onSubmit?.();
	};

	return (
		<div className="flex w-full flex-col gap-2.5">
			<div className="flex w-full items-center gap-2">
				<SearchField
					variant="secondary"
					size="lg"
					maxLength={MAX_FILTER_TEXT_LENGTH}
					value={state.q}
					onChange={(query) => onChange("q", query)}
					onSubmit={handleSubmit}
					placeholder={t("Home.searchPlaceholder")}
					className="min-w-0 flex-1"
				/>
				<Button
					variant={filtersOpen || activeBarCount > 0 ? "primary" : "secondary"}
					size="lg"
					aria-expanded={filtersOpen}
					aria-controls={filterPanelId}
					aria-label={filterLabel}
					onClick={() => setFiltersOpen((open) => !open)}
					className="relative shrink-0 px-3 sm:hidden"
				>
					<LuSlidersHorizontal className="size-4" />
					{activeBarCount > 0 && (
						<span
							aria-hidden="true"
							className="inline-flex size-4 items-center justify-center rounded-full bg-surface text-[10px] font-bold text-primary"
						>
							{activeBarCount}
						</span>
					)}
				</Button>
			</div>
			<div id={filterPanelId} className={filtersOpen ? "block" : "hidden sm:block"}>
				<EventFilterBar
					state={state}
					hasActiveFilters={hasActiveFilters}
					onChange={onChange}
					onClear={handleClear}
					onSubmit={handleSubmit}
				/>
			</div>
		</div>
	);
};

export default HomeSearch;
