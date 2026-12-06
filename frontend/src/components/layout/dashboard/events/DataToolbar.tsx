import { Button, SearchField } from "@/components/ui";
import { LuChevronDown } from "react-icons/lu";
import { Dropdown } from "@heroui/react";
import { useTranslation } from "react-i18next";

export type SortOption = "newest" | "date";

interface DataToolbarProps {
	searchQuery: string;
	onSearchChange: (value: string) => void;
	sortBy: SortOption;
	onSortChange: (value: SortOption) => void;
}

export const DataToolbar = ({
	searchQuery,
	onSearchChange,
	sortBy,
	onSortChange,
}: DataToolbarProps) => {
	const { t } = useTranslation();

	return (
		<div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 md:gap-6 rounded-xl border-thin border-default bg-surface-raised p-4 shadow-sm">
			{/* Search Input */}
			<SearchField
				aria-label={t("DataToolbar.searchAria")}
				placeholder={t("DataToolbar.searchPlaceholder")}
				value={searchQuery}
				onChange={(value) => {
					onSearchChange(value);
				}}
				variant="primary"
				fullWidth
				size="lg"
			/>

			{/* Sort Dropdown */}
			<div className="flex items-center gap-2">
				<span className="text-xs font-medium text-tertiary hidden sm:inline-block whitespace-nowrap">
					{t("DataToolbar.sortBy")}
				</span>
				<Dropdown>
					<Button
						aria-label={t("DataToolbar.sortAria")}
						variant="secondary"
						size="lg"
						className="inline-flex items-center justify-between gap-2 text-sm font-medium"
					>
						<span>
							{sortBy === "newest"
								? t("DataToolbar.sortNewest")
								: t("DataToolbar.sortDate")}
						</span>
						<LuChevronDown className="size-4 text-tertiary" />
					</Button>

					<Dropdown.Popover className="min-w-44 rounded-xl border-thin border-default bg-surface-overlay p-1 shadow-raised">
						<Dropdown.Menu
							aria-label={t("DataToolbar.sortMenuAria")}
							className="flex flex-col gap-0.5"
							onAction={(key) => {
								onSortChange(key as SortOption);
							}}
						>
							<Dropdown.Item
								id="newest"
								className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered
							focus:bg-surface-hovered transition-colors"
							>
								{t("DataToolbar.sortNewest")}
							</Dropdown.Item>
							<Dropdown.Item
								id="date"
								className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered
							focus:bg-surface-hovered transition-colors"
							>
								{t("DataToolbar.sortDate")}
							</Dropdown.Item>
						</Dropdown.Menu>
					</Dropdown.Popover>
				</Dropdown>
			</div>
		</div>
	);
};
