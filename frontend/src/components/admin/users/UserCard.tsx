import { Card, Separator } from "@heroui/react";
import { Avatar, Chip } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/utils/formatDate";
import { useLanguage } from "@/hooks/language/useLanguage";
import type { AdminUserView } from "@/types";
import { UserActionButtons } from "./UserActionButtons";

const roleColorMap: Record<string, "danger" | "primary" | "default"> = {
	ADMIN: "danger",
	ORGANIZER: "primary",
	USER: "default",
};

export interface UserCardProps {
	user: AdminUserView;
	isCurrent?: boolean;
	onViewUser?: (user: AdminUserView) => void;
	onChangeRole?: (user: AdminUserView) => void;
	onToggleStatus?: (user: AdminUserView) => void;
	onDeleteUser?: (user: AdminUserView) => void;
}

export const UserCard = ({
	user,
	isCurrent,
	onViewUser,
	onChangeRole,
	onToggleStatus,
	onDeleteUser,
}: UserCardProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const joinedDate = formatDate(String(user.created_at), language);

	return (
		<Card className="rounded-xl border-thin border-default bg-surface-raised p-4 shadow-sm">
			<Card.Header className="flex items-start justify-between gap-3 p-0">
				<div className="flex items-center gap-3 min-w-0">
					<Avatar
						name={user.display_name}
						src={user.avatar_path ?? undefined}
						size="md"
					/>
					<div className="flex flex-col min-w-0">
						<Card.Title className="font-semibold text-default text-sm truncate">
							{user.display_name}
						</Card.Title>
						<Card.Description className="text-xs text-secondary truncate">
							{user.email}
						</Card.Description>
						{isCurrent && (
							<span className="text-xs text-primary font-medium truncate mt-0.5">
								{t("AdminUsers.table.currentAccount")}
							</span>
						)}
					</div>
				</div>

				<div className="flex items-center gap-1.5">
					<button
						type="button"
						className={`inline-flex items-center gap-1 transition-transform ${
							isCurrent
								? "cursor-default opacity-80"
								: "cursor-pointer hover:scale-105"
						}`}
						disabled={isCurrent}
						onClick={() => !isCurrent && onChangeRole?.(user)}
						title={
							isCurrent
								? t("AdminUsers.actions.cannotChangeSelfRole")
								: t("AdminUsers.actions.changeRole")
						}
					>
						<Chip
							color={roleColorMap[user.user_role] ?? "default"}
							variant="secondary"
							size="sm"
						>
							{user.user_role}
						</Chip>
					</button>
					<Chip
						color={user.is_active ? "success" : "danger"}
						variant="secondary"
						size="sm"
					>
						{user.is_active
							? t("AdminUsers.filters.statusActive")
							: t("AdminUsers.filters.statusInactive")}
					</Chip>
				</div>
			</Card.Header>

			<Card.Content className="flex flex-col gap-1.5 p-0 my-3 text-xs text-secondary">
				<span className="text-tertiary">
					{t("AdminUsers.table.joined", {
						month: joinedDate.month,
						year: joinedDate.year,
					})}
				</span>
			</Card.Content>

			<Separator />

			<Card.Footer className="flex justify-start gap-2 p-0 pt-3">
				<UserActionButtons
					user={user}
					isCurrent={isCurrent}
					onViewUser={onViewUser}
					onChangeRole={onChangeRole}
					onToggleStatus={onToggleStatus}
					onDeleteUser={onDeleteUser}
				/>
			</Card.Footer>
		</Card>
	);
};

export default UserCard;
