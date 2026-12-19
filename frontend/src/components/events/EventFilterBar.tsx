import { Dropdown, Input, Label, TextField } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuChevronDown } from "react-icons/lu";

import { Button } from "@/components/ui";
import type { EventFilterState } from "@/hooks";
import { MAX_FILTER_TEXT_LENGTH } from "@/hooks/events/useEventFilters";
import type { EventSort } from "@/types";
import { VALIDATION_LIMITS } from "@/validations/limits";

interface FilterOption {
	id: string;
	label: string;
}

interface FilterDropdownProps {
	ariaLabel: string;
	selectedId: string;
	options: FilterOption[];
	onSelect: (id: string) => void;
}

const FilterDropdown = ({ ariaLabel, selectedId, options, onSelect }: FilterDropdownProps) => {
	const label = options.find((option) => option.id === selectedId)?.label ?? "";

	return (
		<Dropdown>
			<Button
				variant="secondary"
				size="sm"
				aria-label={`${ariaLabel}: ${label}`}
				className="inline-flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-center"
			>
				<span className="truncate">{label}</span>
				<LuChevronDown className="size-4 shrink-0" />
			</Button>
			<Dropdown.Popover
				placement="bottom start"
				className="m-1 rounded-xl bg-surface-sunken p-1 shadow-raised"
			>
				<Dropdown.Menu
					aria-label={ariaLabel}
					selectionMode="single"
					selectedKeys={[selectedId]}
					onAction={(key) => onSelect(String(key))}
					className="bg-surface-sunken p-2"
				>
					{options.map((option) => (
						<Dropdown.Item key={option.id} id={option.id}>
							{option.label}
						</Dropdown.Item>
					))}
				</Dropdown.Menu>
			</Dropdown.Popover>
		</Dropdown>
	);
};

export interface EventFilterBarProps {
	state: EventFilterState;
	hasActiveFilters?: boolean;
	onChange: <K extends keyof EventFilterState>(key: K, value: EventFilterState[K]) => void;
	onClear: () => void;
	onSubmit?: () => void;
}

export const EventFilterBar = ({
	state,
	hasActiveFilters = true,
	onChange,
	onClear,
	onSubmit,
}: EventFilterBarProps) => {
	const { t } = useTranslation();

	const priceOptions: FilterOption[] = [
		{ id: "any", label: t("EventFilters.anyPrice") },
		{ id: "free", label: t("EventFilters.free") },
		{ id: "paid", label: t("EventFilters.paid") },
		{ id: "range", label: t("EventFilters.priceRange") },
	];

	const dateOptions: FilterOption[] = [
		{ id: "any", label: t("EventFilters.anyDate") },
		{ id: "upcoming", label: t("EventFilters.upcoming") },
		{ id: "range", label: t("EventFilters.customRange") },
	];

	const sortOptions: FilterOption[] = [
		{ id: "start_date:asc", label: t("EventFilters.sortDateAsc") },
		{ id: "start_date:desc", label: t("EventFilters.sortDateDesc") },
		{ id: "price:asc", label: t("EventFilters.sortPriceAsc") },
		{ id: "price:desc", label: t("EventFilters.sortPriceDesc") },
		{ id: "created_at:desc", label: t("EventFilters.sortCreatedAtDesc") },
	];

	const priceRange = state.price.kind === "range" ? state.price : null;
	const dateRange = state.date.kind === "range" ? state.date : null;

	const updatePrice = (key: "min" | "max", value: string) => {
		const parsed =
			value === ""
				? undefined
				: Math.min(VALIDATION_LIMITS.MAX_PRICE, Math.max(0, Number(value)));
		const amount = Number.isNaN(parsed) ? undefined : parsed;

		onChange("price", {
			kind: "range",
			min: key === "min" ? amount : priceRange?.min,
			max: key === "max" ? amount : priceRange?.max,
		});
	};

	const clampPrice = (key: "min" | "max") => {
		if (
			!priceRange ||
			priceRange.min === undefined ||
			priceRange.max === undefined ||
			priceRange.min <= priceRange.max
		) {
			return;
		}

		onChange(
			"price",
			key === "min"
				? { kind: "range", min: priceRange.min, max: priceRange.min }
				: { kind: "range", min: priceRange.max, max: priceRange.max },
		);
	};

	const updateDate = (key: "from" | "to", value: string) => {
		if (!dateRange) {
			return;
		}

		let from = key === "from" ? value : dateRange.from;
		let to = key === "to" ? value : dateRange.to;

		if (from && to && from > to) {
			if (key === "from") {
				to = from;
			} else {
				from = to;
			}
		}

		onChange("date", { kind: "range", from, to });
	};

	return (
		<div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
			<FilterDropdown
				ariaLabel={t("EventFilters.price")}
				selectedId={state.price.kind}
				options={priceOptions}
				onSelect={(id) =>
					onChange(
						"price",
						id === "range"
							? { kind: "range" }
							: { kind: id as "any" | "free" | "paid" },
					)
				}
			/>

			{priceRange && (
				<>
					<Input
						type="number"
						min={0}
						max={priceRange.max ?? VALIDATION_LIMITS.MAX_PRICE}
						aria-label={t("EventFilters.minPrice")}
						placeholder={t("EventFilters.minPrice")}
						value={priceRange.min ?? ""}
						onChange={(event) => updatePrice("min", event.target.value)}
						onBlur={() => clampPrice("min")}
						className="w-full sm:w-28"
					/>
					<Input
						type="number"
						min={priceRange.min ?? 0}
						max={VALIDATION_LIMITS.MAX_PRICE}
						aria-label={t("EventFilters.maxPrice")}
						placeholder={t("EventFilters.maxPrice")}
						value={priceRange.max ?? ""}
						onChange={(event) => updatePrice("max", event.target.value)}
						onBlur={() => clampPrice("max")}
						className="w-full sm:w-28"
					/>
				</>
			)}

			<FilterDropdown
				ariaLabel={t("EventFilters.date")}
				selectedId={state.date.kind}
				options={dateOptions}
				onSelect={(id) =>
					onChange(
						"date",
						id === "range"
							? { kind: "range", from: "", to: "" }
							: { kind: id as "any" | "upcoming" },
					)
				}
			/>

			{dateRange && (
				<>
					<TextField className="col-span-2 flex items-center gap-1 sm:col-span-1">
						<Label className="text-sm text-secondary">{t("EventFilters.from")}</Label>
						<Input
							type="date"
							value={dateRange.from}
							onChange={(event) => updateDate("from", event.target.value)}
							className="w-full sm:w-36"
						/>
					</TextField>
					<TextField className="col-span-2 flex items-center gap-1 sm:col-span-1">
						<Label className="text-sm text-secondary">{t("EventFilters.to")}</Label>
						<Input
							type="date"
							value={dateRange.to}
							onChange={(event) => updateDate("to", event.target.value)}
							className="w-full sm:w-36"
						/>
					</TextField>
				</>
			)}

			<Input
				aria-label={t("EventFilters.location")}
				placeholder={t("EventFilters.location")}
				value={state.location}
				maxLength={MAX_FILTER_TEXT_LENGTH}
				onChange={(event) => onChange("location", event.target.value)}
				onKeyDown={(event) => {
					if (event.key === "Enter") {
						onSubmit?.();
					}
				}}
				className="col-span-2 w-full sm:col-span-1 sm:w-40"
			/>

			<div className="col-span-2 sm:col-span-1">
				<FilterDropdown
					ariaLabel={t("EventFilters.sort")}
					selectedId={state.sort}
					options={sortOptions}
					onSelect={(id) => onChange("sort", id as EventSort)}
				/>
			</div>

			{hasActiveFilters && (
				<Button
					variant="ghost"
					size="sm"
					onClick={onClear}
					className="col-span-2 text-secondary sm:col-span-1"
				>
					{t("EventFilters.clearAll")}
				</Button>
			)}
		</div>
	);
};

export default EventFilterBar;
