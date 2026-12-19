import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { z } from "zod";

import { toDateTimeLocal } from "@/utils/formatDate";
import { readEnumParam, setOrDeleteParam } from "@/utils/searchParams";
import type { EventFilters, EventSort } from "@/types";
import { VALIDATION_LIMITS } from "@/validations/limits";

export const DEFAULT_EVENT_SORT: EventSort = "start_date:asc";
export const MAX_FILTER_TEXT_LENGTH = 255;

const EVENT_SORTS: EventSort[] = [
	"start_date:asc",
	"start_date:desc",
	"price:asc",
	"price:desc",
	"created_at:desc",
];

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

export const countActiveBarFilters = (state: EventFilterState, dateExplicit = false) => {
	let count = 0;
	if (state.price.kind !== "any") {
		count += 1;
	}
	if (state.date.kind !== "any" || dateExplicit) {
		count += 1;
	}
	if (state.location.trim()) {
		count += 1;
	}
	if (state.sort !== DEFAULT_EVENT_SORT) {
		count += 1;
	}
	return count;
};

export const hasActiveEventFilters = (
	state: EventFilterState,
	dateExplicit = false,
	categoryId?: string,
) =>
	Boolean(categoryId) ||
	Boolean(state.q.trim()) ||
	countActiveBarFilters(state, dateExplicit) > 0;

const initialState: EventFilterState = {
	q: "",
	location: "",
	price: { kind: "any" },
	date: { kind: "any" },
	sort: DEFAULT_EVENT_SORT,
};

const parseNumber = (value: string | null) => {
	if (value === null || value.trim() === "") {
		return undefined;
	}
	const parsed = Number(value);
	return Number.isFinite(parsed) ? parsed : undefined;
};

const clampPrice = (value: number | undefined) => {
	if (value === undefined) {
		return undefined;
	}
	return Math.min(VALIDATION_LIMITS.MAX_PRICE, Math.max(0, value));
};

const sliceFilterText = (value: string | null) => (value ?? "").slice(0, MAX_FILTER_TEXT_LENGTH);

const localDateSchema = z.iso.date();

const toLocalDateInput = (value: string | null) => {
	if (!value) {
		return undefined;
	}
	if (localDateSchema.safeParse(value).success) {
		return value;
	}
	return toDateTimeLocal(value).split("T")[0] || undefined;
};

const readStateFromParams = (params: URLSearchParams): EventFilterState => {
	const sort = readEnumParam(params.get("sort"), EVENT_SORTS, DEFAULT_EVENT_SORT);

	const minPrice = clampPrice(parseNumber(params.get("minPrice")));
	const maxPrice = clampPrice(parseNumber(params.get("maxPrice")));
	const isFree = params.get("isFree");
	let price: PriceFilterState = { kind: "any" };

	if (isFree === "true") {
		price = { kind: "free" };
	} else if (minPrice !== undefined || maxPrice !== undefined) {
		price = { kind: "range", min: minPrice, max: maxPrice };
	} else if (isFree === "false") {
		price = { kind: "paid" };
	}

	const from = toLocalDateInput(params.get("from"));
	const to = toLocalDateInput(params.get("to"));
	let date: DateFilterState = { kind: "any" };

	if (from !== undefined || to !== undefined) {
		date = { kind: "range", from: from ?? "", to: to ?? "" };
	} else if (params.get("upcoming") === "true") {
		date = { kind: "upcoming" };
	}

	return {
		q: sliceFilterText(params.get("q")),
		location: sliceFilterText(params.get("location")),
		price,
		date,
		sort,
	};
};

const FILTER_PARAM_KEYS = [
	"q",
	"location",
	"isFree",
	"minPrice",
	"maxPrice",
	"from",
	"to",
	"upcoming",
	"sort",
] as const;

const readFilterParams = (params: URLSearchParams) => {
	const next = new URLSearchParams();
	for (const key of FILTER_PARAM_KEYS) {
		const value = params.get(key);
		if (value !== null) {
			next.set(key, value);
		}
	}
	return next.toString();
};

const toIsoAt = (date: string, time: string) => {
	const parsed = new Date(`${date}T${time}`);
	return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
};

const priceBounds = (price: PriceFilterState) =>
	price.kind === "range"
		? { min: price.min, max: price.max }
		: { min: undefined, max: undefined };

const useDebouncedValue = <T>(value: T, delay = 300) => {
	const [debouncedValue, setDebouncedValue] = useState<T>(value);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		timeoutRef.current = setTimeout(() => setDebouncedValue(value), delay);

		return () => {
			if (timeoutRef.current !== null) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, [value, delay]);

	const flush = useCallback((nextValue: T) => {
		if (timeoutRef.current !== null) {
			clearTimeout(timeoutRef.current);
		}
		setDebouncedValue(nextValue);
	}, []);

	return [debouncedValue, flush] as const;
};

export const useEventFilters = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const [state, setState] = useState<EventFilterState>(() => readStateFromParams(searchParams));
	const [dateExplicit, setDateExplicit] = useState(false);
	const [debouncedQuery, setDebouncedQuery] = useDebouncedValue(state.q);
	const [debouncedLocation, setDebouncedLocation] = useDebouncedValue(state.location);
	const { min: priceMin, max: priceMax } = priceBounds(state.price);
	const [debouncedMinPrice, setDebouncedMinPrice] = useDebouncedValue(priceMin);
	const [debouncedMaxPrice, setDebouncedMaxPrice] = useDebouncedValue(priceMax);
	const search = searchParams.toString();
	const syncedSearchRef = useRef(search);
	const lastFilterParamsRef = useRef(readFilterParams(searchParams));
	const pendingParamsRef = useRef<URLSearchParams | null>(null);
	const skipUrlWriteRef = useRef(false);

	const commitParams = useCallback(
		(mutate: (params: URLSearchParams) => void) => {
			const next = new URLSearchParams(pendingParamsRef.current ?? searchParams);
			mutate(next);
			pendingParamsRef.current = next;
			syncedSearchRef.current = next.toString();
			lastFilterParamsRef.current = readFilterParams(next);
			setSearchParams(next, { replace: true });
		},
		[searchParams, setSearchParams],
	);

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
			const from = state.date.from ? toIsoAt(state.date.from, "00:00:00") : undefined;
			const to = state.date.to ? toIsoAt(state.date.to, "23:59:59.999") : undefined;
			const invertedRange =
				from !== undefined && to !== undefined && new Date(from) > new Date(to);

			if (!invertedRange) {
				if (from) {
					next.from = from;
				}
				if (to) {
					next.to = to;
				}
			}
		}

		return next;
	}, [state, debouncedQuery, debouncedLocation, debouncedMinPrice, debouncedMaxPrice]);

	useEffect(() => {
		if (search === syncedSearchRef.current) {
			return;
		}

		syncedSearchRef.current = search;
		pendingParamsRef.current = null;
		const urlFilterParams = readFilterParams(searchParams);
		if (urlFilterParams === lastFilterParamsRef.current) {
			return;
		}

		lastFilterParamsRef.current = urlFilterParams;
		const hydrated = readStateFromParams(searchParams);
		const { min: hydratedMin, max: hydratedMax } = priceBounds(hydrated.price);

		skipUrlWriteRef.current = true;
		setDateExplicit(false);
		setState(hydrated);
		setDebouncedQuery(hydrated.q);
		setDebouncedLocation(hydrated.location);
		setDebouncedMinPrice(hydratedMin);
		setDebouncedMaxPrice(hydratedMax);
	}, [
		search,
		searchParams,
		setDebouncedQuery,
		setDebouncedLocation,
		setDebouncedMinPrice,
		setDebouncedMaxPrice,
	]);

	useEffect(() => {
		if (skipUrlWriteRef.current) {
			skipUrlWriteRef.current = false;
			return;
		}

		const next = new URLSearchParams(pendingParamsRef.current ?? searchParams);

		setOrDeleteParam(next, "q", filters.q);
		setOrDeleteParam(next, "location", filters.location);
		setOrDeleteParam(next, "isFree", filters.isFree);
		setOrDeleteParam(next, "minPrice", filters.minPrice);
		setOrDeleteParam(next, "maxPrice", filters.maxPrice);
		const dateRange = state.date.kind === "range" ? state.date : null;
		const hasValidDateRange =
			dateRange !== null &&
			!(dateRange.from && dateRange.to && dateRange.from > dateRange.to);
		if (dateRange === null) {
			setOrDeleteParam(next, "from", undefined);
			setOrDeleteParam(next, "to", undefined);
		} else if (dateExplicit) {
			setOrDeleteParam(next, "from", (hasValidDateRange && dateRange.from) || undefined);
			setOrDeleteParam(next, "to", (hasValidDateRange && dateRange.to) || undefined);
		}
		setOrDeleteParam(next, "upcoming", filters.upcoming ? "true" : undefined);
		setOrDeleteParam(
			next,
			"sort",
			filters.sort === DEFAULT_EVENT_SORT ? undefined : filters.sort,
		);

		const nextSearch = next.toString();
		if (nextSearch !== search) {
			syncedSearchRef.current = nextSearch;
			lastFilterParamsRef.current = readFilterParams(next);
			pendingParamsRef.current = next;
			setSearchParams(next, { replace: true });
		}
	}, [filters, state.date, dateExplicit, search, searchParams, setSearchParams]);

	const setFilter = <K extends keyof EventFilterState>(key: K, value: EventFilterState[K]) => {
		if (key === "date") {
			setDateExplicit(true);
		}
		setState((current) => ({ ...current, [key]: value }));
	};

	const clearDateFilter = () => {
		setDateExplicit(false);
		setState((current) => ({ ...current, date: { kind: "any" } }));
	};

	const reset = () => {
		setDateExplicit(false);
		setState({ ...initialState });
		setDebouncedQuery("");
		setDebouncedLocation("");
		setDebouncedMinPrice(undefined);
		setDebouncedMaxPrice(undefined);
	};

	return { state, filters, setFilter, clearDateFilter, reset, commitParams, dateExplicit };
};

export default useEventFilters;
