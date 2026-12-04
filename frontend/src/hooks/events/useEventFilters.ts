import { useMemo, useState } from "react";
import { useDebounceValue } from "usehooks-ts";

import type { EventFilters, EventSort } from "@/types";

const DEFAULT_SORT: EventSort = "start_date:asc";

export type PriceFilterState =
	| { kind: "any" }
	| { kind: "free" }
	| { kind: "paid" }
	| { kind: "range"; min?: number; max?: number };

export type DateFilterState =
	{ kind: "any" } | { kind: "upcoming" } | { kind: "range"; from: string; to: string };

export interface EventFilterState {
	q: string;
	location: string;
	price: PriceFilterState;
	date: DateFilterState;
	sort: EventSort;
}

const initialState: EventFilterState = {
	q: "",
	location: "",
	price: { kind: "any" },
	date: { kind: "any" },
	sort: DEFAULT_SORT,
};

const startOfDay = (date: string) => new Date(`${date}T00:00:00`).toISOString();
const endOfDay = (date: string) => new Date(`${date}T23:59:59.999`).toISOString();

export const useEventFilters = () => {
	const [state, setState] = useState<EventFilterState>(initialState);
	const [debouncedQuery] = useDebounceValue(state.q, 300);
	const [debouncedLocation] = useDebounceValue(state.location, 300);
	const priceMin = state.price.kind === "range" ? state.price.min : undefined;
	const priceMax = state.price.kind === "range" ? state.price.max : undefined;
	const [debouncedMinPrice] = useDebounceValue(priceMin, 300);
	const [debouncedMaxPrice] = useDebounceValue(priceMax, 300);

	const filters = useMemo<EventFilters>(() => {
		const next: EventFilters = { sort: state.sort };

		if (debouncedQuery.trim()) {
			next.q = debouncedQuery.trim();
		}
		if (debouncedLocation.trim()) {
			next.location = debouncedLocation.trim();
		}

		if (state.price.kind === "free") {
			next.isFree = true;
		}
		if (state.price.kind === "paid") {
			next.isFree = false;
		}
		if (state.price.kind === "range") {
			const invalidRange =
				debouncedMinPrice !== undefined &&
				debouncedMaxPrice !== undefined &&
				debouncedMinPrice > debouncedMaxPrice;

			if (!invalidRange) {
				next.minPrice = debouncedMinPrice;
				next.maxPrice = debouncedMaxPrice;
			}
		}

		if (state.date.kind === "upcoming") {
			next.upcoming = true;
		}
		if (state.date.kind === "range") {
			if (state.date.from) {
				next.from = startOfDay(state.date.from);
			}
			if (state.date.to) {
				next.to = endOfDay(state.date.to);
			}
		}

		return next;
	}, [state, debouncedQuery, debouncedLocation, debouncedMinPrice, debouncedMaxPrice]);

	const setFilter = <K extends keyof EventFilterState>(key: K, value: EventFilterState[K]) => {
		setState((current) => ({ ...current, [key]: value }));
	};

	const reset = () => setState({ ...initialState });

	return { state, filters, setFilter, reset };
};

export default useEventFilters;
