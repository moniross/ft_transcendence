import { Button, SearchField } from "@/components/ui";
import { LuChevronDown } from "react-icons/lu";
import { Dropdown } from "@heroui/react";
import { useTranslation } from "react-i18next";

export type RoleFilter = "all" | "USER" | "ORGANIZER" | "ADMIN";
export type StatusFilter = "all" | "active" | "inactive";

interface UsersToolbarProps {
	searchQuery: string;
	onSearchChange: (value: string) => void;
	roleFilter: RoleFilter;
	onRoleChange: (value: RoleFilter) => void;
	statusFilter: StatusFilter;
	onStatusChange: (value: StatusFilter) => void;
}

export const UsersToolbar = ({
	searchQuery,
	onSearchChange,
	roleFilter,
	onRoleChange,
	statusFilter,
	onStatusChange,
}: UsersToolbarProps) => {
	const { t } = useTranslation();

	const roleLabels: Record<RoleFilter, string> = {
		all: t("AdminUsers.filters.allRoles"),
		USER: t("AdminUsers.filters.roleUser"),
		ORGANIZER: t("AdminUsers.filters.roleOrganizer"),
		ADMIN: t("AdminUsers.filters.roleAdmin"),
	};

	const statusLabels: Record<StatusFilter, string> = {
		all: t("AdminUsers.filters.allStatuses"),
		active: t("AdminUsers.filters.statusActive"),
		inactive: t("AdminUsers.filters.statusInactive"),
	};

	return (
		<div className="mb-8 flex flex-col lg:flex-row lg:items-center gap-6 rounded-xl border-thin border-default bg-surface-raised p-4">
			<SearchField
				aria-label={t("AdminUsers.filters.searchAria")}
				placeholder={t("AdminUsers.filters.searchPlaceholder")}
				value={searchQuery}
				onChange={onSearchChange}
				variant="primary"
				fullWidth
				size="lg"
			/>

			<div className="flex items-center gap-3">
				{/* Role Filter Dropdown */}
				<div className="flex items-center gap-2">
					<span className="text-sm font-medium text-tertiary hidden sm:inline-block whitespace-nowrap">
						{t("AdminUsers.filters.roleLabel")}
					</span>
					<Dropdown>
						<Button
							aria-label={t("AdminUsers.filters.roleAria")}
							variant="secondary"
							size="lg"
							className="inline-flex items-center justify-between gap-2 text-sm font-medium"
						>
							<span>{roleLabels[roleFilter]}</span>
							<LuChevronDown className="size-4 text-tertiary" />
						</Button>

						<Dropdown.Popover className="min-w-44 rounded-xl border-thin border-default bg-surface-overlay p-1 shadow-raised">
							<Dropdown.Menu
								aria-label={t("AdminUsers.filters.roleAria")}
								className="flex flex-col gap-0.5"
								onAction={(key) => onRoleChange(key as RoleFilter)}
							>
								<Dropdown.Item
									id="all"
									className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered focus:bg-surface-hovered transition-colors"
								>
									{t("AdminUsers.filters.allRoles")}
								</Dropdown.Item>
								<Dropdown.Item
									id="USER"
									className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered focus:bg-surface-hovered transition-colors"
								>
									{t("AdminUsers.filters.roleUser")}
								</Dropdown.Item>
								<Dropdown.Item
									id="ORGANIZER"
									className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered focus:bg-surface-hovered transition-colors"
								>
									{t("AdminUsers.filters.roleOrganizer")}
								</Dropdown.Item>
								<Dropdown.Item
									id="ADMIN"
									className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered focus:bg-surface-hovered transition-colors"
								>
									{t("AdminUsers.filters.roleAdmin")}
								</Dropdown.Item>
							</Dropdown.Menu>
						</Dropdown.Popover>
					</Dropdown>
				</div>

				{/* Status Filter Dropdown */}
				<div className="flex items-center gap-2">
					<span className="text-sm font-medium text-tertiary hidden sm:inline-block whitespace-nowrap">
						{t("AdminUsers.filters.statusLabel")}
					</span>
					<Dropdown>
						<Button
							aria-label={t("AdminUsers.filters.statusAria")}
							variant="secondary"
							size="lg"
							className="inline-flex items-center justify-between gap-2 text-sm font-medium"
						>
							<span>{statusLabels[statusFilter]}</span>
							<LuChevronDown className="size-4 text-tertiary" />
						</Button>

						<Dropdown.Popover className="min-w-44 rounded-xl border-thin border-default bg-surface-overlay p-1 shadow-raised">
							<Dropdown.Menu
								aria-label={t("AdminUsers.filters.statusAria")}
								className="flex flex-col gap-0.5"
								onAction={(key) => onStatusChange(key as StatusFilter)}
							>
								<Dropdown.Item
									id="all"
									className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered focus:bg-surface-hovered transition-colors"
								>
									{t("AdminUsers.filters.allStatuses")}
								</Dropdown.Item>
								<Dropdown.Item
									id="active"
									className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered focus:bg-surface-hovered transition-colors"
								>
									{t("AdminUsers.filters.statusActive")}
								</Dropdown.Item>
								<Dropdown.Item
									id="inactive"
									className="cursor-pointer rounded-lg px-3 py-2 text-sm text-default hover:bg-surface-hovered focus:bg-surface-hovered transition-colors"
								>
									{t("AdminUsers.filters.statusInactive")}
								</Dropdown.Item>
							</Dropdown.Menu>
						</Dropdown.Popover>
					</Dropdown>
				</div>
			</div>
		</div>
	);
};

export default UsersToolbar;
