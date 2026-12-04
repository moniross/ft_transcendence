import { Dropdown, Input, Label, TextField } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuChevronDown } from "react-icons/lu";

import { Button } from "@/components/ui";
import type { EventFilterState } from "@/hooks";
import type { EventSort } from "@/types";

interface FilterOption {
	id: string;
	label: string;
}

interface FilterDropdownProps {
	label: string;
	ariaLabel: string;
	options: FilterOption[];
	onSelect: (id: string) => void;
}

const FilterDropdown = ({ label, ariaLabel, options, onSelect }: FilterDropdownProps) => (
	<Dropdown>
		<Button
			variant="secondary"
			size="sm"
			className="inline-flex items-center gap-1"
			aria-label={`${ariaLabel}: ${label}`}
		>
			{label}
			<LuChevronDown className="size-4" />
		</Button>
		<Dropdown.Popover
			placement="bottom start"
			className="m-1 rounded-xl bg-surface-sunken p-1 shadow-raised"
		>
			<Dropdown.Menu
				aria-label={ariaLabel}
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

export interface EventFilterBarProps {
	state: EventFilterState;
	onChange: <K extends keyof EventFilterState>(key: K, value: EventFilterState[K]) => void;
	onClear: () => void;
}

export const EventFilterBar = ({ state, onChange, onClear }: EventFilterBarProps) => {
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
		const parsed = value === "" ? undefined : Math.max(0, Number(value));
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
		<div className="flex flex-wrap items-center gap-2">
			<FilterDropdown
				label={priceOptions.find((option) => option.id === state.price.kind)?.label ?? ""}
				ariaLabel={t("EventFilters.price")}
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
						max={priceRange.max}
						aria-label={t("EventFilters.minPrice")}
						placeholder={t("EventFilters.minPrice")}
						value={priceRange.min ?? ""}
						onChange={(event) => updatePrice("min", event.target.value)}
						onBlur={() => clampPrice("min")}
						className="w-28"
					/>
					<Input
						type="number"
						min={priceRange.min ?? 0}
						aria-label={t("EventFilters.maxPrice")}
						placeholder={t("EventFilters.maxPrice")}
						value={priceRange.max ?? ""}
						onChange={(event) => updatePrice("max", event.target.value)}
						onBlur={() => clampPrice("max")}
						className="w-28"
					/>
				</>
			)}

			<FilterDropdown
				label={dateOptions.find((option) => option.id === state.date.kind)?.label ?? ""}
				ariaLabel={t("EventFilters.date")}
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
					<TextField className="flex items-center gap-1">
						<Label className="text-sm text-secondary">{t("EventFilters.from")}</Label>
						<Input
							type="date"
							value={dateRange.from}
							onChange={(event) => updateDate("from", event.target.value)}
							className="w-36"
						/>
					</TextField>
					<TextField className="flex items-center gap-1">
						<Label className="text-sm text-secondary">{t("EventFilters.to")}</Label>
						<Input
							type="date"
							value={dateRange.to}
							onChange={(event) => updateDate("to", event.target.value)}
							className="w-36"
						/>
					</TextField>
				</>
			)}

			<Input
				aria-label={t("EventFilters.location")}
				placeholder={t("EventFilters.location")}
				value={state.location}
				maxLength={255}
				onChange={(event) => onChange("location", event.target.value)}
				className="w-40"
			/>

			<FilterDropdown
				label={sortOptions.find((option) => option.id === state.sort)?.label ?? ""}
				ariaLabel={t("EventFilters.sort")}
				options={sortOptions}
				onSelect={(id) => onChange("sort", id as EventSort)}
			/>

			<Button variant="ghost" size="sm" onClick={onClear} className="text-secondary">
				{t("EventFilters.clearAll")}
			</Button>
		</div>
	);
};

export default EventFilterBar;
