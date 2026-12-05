import { Avatar, Chip, ResultsState } from "@/components/ui";
import { Table } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/utils/formatDate";
import { useLanguage } from "@/hooks/language/useLanguage";
import type { AdminUserView } from "@/types";
import { UserActionButtons } from "./UserActionButtons";
import { UserCard } from "./UserCard";

export type ResultTypes = "results" | "loading" | "error" | "empty";

const roleColorMap: Record<string, "danger" | "primary" | "default"> = {
	ADMIN: "danger",
	ORGANIZER: "primary",
	USER: "default",
};

export interface UsersTableProps {
	users: AdminUserView[];
	resultsStatus: ResultTypes;
	totalFilteredCount: number;
	skeletonCount?: number;
	currentUserId?: string;
	onViewUser?: (user: AdminUserView) => void;
	onChangeRole?: (user: AdminUserView) => void;
	onToggleStatus?: (user: AdminUserView) => void;
	onDeleteUser?: (user: AdminUserView) => void;
}

export const UsersTable = ({
	users,
	resultsStatus,
	totalFilteredCount,
	skeletonCount = 4,
	currentUserId,
	onViewUser,
	onChangeRole,
	onToggleStatus,
	onDeleteUser,
}: UsersTableProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();

	return (
		<ResultsState
			loading={resultsStatus === "loading"}
			error={
				resultsStatus === "error"
					? { message: t("AdminUsers.table.errorLoadFailed") }
					: null
			}
			isEmpty={
				resultsStatus === "empty" ||
				(resultsStatus === "results" && totalFilteredCount === 0)
			}
			emptyMessage={t("AdminUsers.table.emptyMessage")}
			layout="list"
			skeletonCount={skeletonCount}
			skeletonClassName="h-16 min-w-full bg-surface-raised"
		>
			{/* Desktop Table View */}
			<div className="hidden md:block">
				<Table>
					<Table.ScrollContainer>
						<Table.Content aria-label={t("AdminUsers.table.ariaLabel")}>
							<Table.Header className="bg-surface-raised">
								<Table.Column isRowHeader>
									{t("AdminUsers.table.colUser")}
								</Table.Column>
								<Table.Column>{t("AdminUsers.table.colRole")}</Table.Column>
								<Table.Column>{t("AdminUsers.table.colStatus")}</Table.Column>
								<Table.Column>{t("AdminUsers.table.colEmail")}</Table.Column>
								<Table.Column>{t("AdminUsers.table.colActions")}</Table.Column>
							</Table.Header>
							<Table.Body>
								{users.map((user) => {
									const isCurrent = currentUserId === user.id;
									const joinedDate = formatDate(
										String(user.created_at),
										language,
									);

									return (
										<Table.Row key={user.id}>
											{/* User Column */}
											<Table.Cell className="font-medium">
												<div className="flex items-center gap-3">
													<Avatar
														name={user.display_name}
														src={user.avatar_path ?? undefined}
														size="md"
													/>
													<div className="flex flex-col min-w-0">
														<span className="font-semibold text-default truncate">
															{user.display_name}
														</span>
														<span className="text-xs text-secondary truncate">
															{t("AdminUsers.table.joined", {
																month: joinedDate.month,
																year: joinedDate.year,
															})}
														</span>
														{isCurrent && (
															<span className="text-xs text-primary font-medium truncate mt-0.5">
																{t(
																	"AdminUsers.table.currentAccount",
																)}
															</span>
														)}
													</div>
												</div>
											</Table.Cell>

											{/* Role Column */}
											<Table.Cell>
												<Chip
													color={
														roleColorMap[user.user_role] ?? "default"
													}
													variant="secondary"
													size="sm"
												>
													{user.user_role}
												</Chip>
											</Table.Cell>

											{/* Status Column */}
											<Table.Cell>
												<Chip
													color={user.is_active ? "success" : "danger"}
													variant="secondary"
													size="sm"
												>
													{user.is_active
														? t("AdminUsers.filters.statusActive")
														: t("AdminUsers.filters.statusInactive")}
												</Chip>
											</Table.Cell>

											{/* Email Column */}
											<Table.Cell className="text-secondary text-sm">
												{user.email}
											</Table.Cell>

											{/* Actions Column */}
											<Table.Cell>
												<UserActionButtons
													user={user}
													isCurrent={isCurrent}
													onViewUser={onViewUser}
													onChangeRole={onChangeRole}
													onToggleStatus={onToggleStatus}
													onDeleteUser={onDeleteUser}
												/>
											</Table.Cell>
										</Table.Row>
									);
								})}
							</Table.Body>
						</Table.Content>
					</Table.ScrollContainer>
				</Table>
			</div>

			{/* Mobile Card View */}
			<div className="flex flex-col gap-3 md:hidden">
				{users.map((user) => (
					<UserCard
						key={user.id}
						user={user}
						isCurrent={currentUserId === user.id}
						onViewUser={onViewUser}
						onChangeRole={onChangeRole}
						onToggleStatus={onToggleStatus}
						onDeleteUser={onDeleteUser}
					/>
				))}
			</div>
		</ResultsState>
	);
};

export default UsersTable;
