import { Modal } from "@heroui/react";
import { Avatar, Chip } from "@/components/ui";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/language/useLanguage";
import { formatDate } from "@/utils/formatDate";
import { fetchAdminUserById } from "@/services/adminUserService";
import type { AdminUserDetail, AdminUserView } from "@/types";
import { LuCalendar, LuMail, LuMapPin, LuTicket } from "react-icons/lu";

interface UserDetailsModalProps {
	user: AdminUserView | null;
	onClose: () => void;
	isCurrent?: boolean;
}

const roleColorMap: Record<string, "danger" | "primary" | "default"> = {
	ADMIN: "danger",
	ORGANIZER: "primary",
	USER: "default",
};

export const UserDetailsModal = ({ user, onClose, isCurrent }: UserDetailsModalProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const [userDetail, setUserDetail] = useState<AdminUserDetail | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		if (!user) {
			return;
		}

		const loadUserDetail = async () => {
			try {
				const data = await fetchAdminUserById(user.id);
				setUserDetail(data);
			} catch {
				setUserDetail({
					...user,
					total_events_created: 0,
				});
			} finally {
				setIsLoading(false);
			}
		};

		loadUserDetail();
	}, [user]);

	if (!user) {
		return null;
	}

	const displayData = userDetail ?? user;
	const joinedDate = formatDate(String(user.created_at), language);
	const updatedDate = formatDate(String(user.updated_at), language);

	return (
		<Modal isOpen={user !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
			<Modal.Backdrop variant="opaque">
				<Modal.Container size="lg" placement="center">
					<Modal.Dialog className="rounded-xl border-thin border-default bg-surface-overlay p-6 shadow-raised">
						<Modal.CloseTrigger />
						<Modal.Header className="flex flex-col gap-1 p-0 pb-4">
							<h3 className="font-display text-xl font-bold text-default">
								{t("AdminUsers.modals.viewTitle")}
							</h3>
							<p className="text-xs text-secondary">
								{t("AdminUsers.modals.viewSubtitle")}
							</p>
						</Modal.Header>

						<Modal.Body className="flex flex-col gap-5 p-0 py-2">
							<div className="flex items-center gap-4 rounded-xl bg-surface-raised p-4 border-thin border-default">
								<Avatar
									name={displayData.display_name}
									src={displayData.avatar_path ?? undefined}
									size="lg"
								/>
								<div className="flex flex-col min-w-0 flex-1">
									<div className="flex items-center gap-2 flex-wrap">
										<span className="font-semibold text-default text-base truncate">
											{displayData.display_name}
										</span>
										{isCurrent && (
											<span className="text-xs text-primary font-medium">
												({t("AdminUsers.table.currentAccount")})
											</span>
										)}
									</div>
									{displayData.username && (
										<span className="text-xs text-secondary truncate">
											@{displayData.username}
										</span>
									)}
									<span className="text-xs text-tertiary truncate">
										{displayData.email}
									</span>
								</div>

								<div className="flex flex-col items-end gap-1.5">
									<Chip
										color={roleColorMap[displayData.user_role] ?? "default"}
										variant="secondary"
										size="sm"
									>
										{displayData.user_role}
									</Chip>
									<Chip
										color={displayData.is_active ? "success" : "danger"}
										variant="secondary"
										size="sm"
									>
										{displayData.is_active
											? t("AdminUsers.filters.statusActive")
											: t("AdminUsers.filters.statusInactive")}
									</Chip>
								</div>
							</div>

							<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
								<div className="flex items-center gap-3 rounded-lg border-thin border-default bg-surface p-3 text-xs">
									<LuTicket className="size-4 text-primary" />
									<div className="flex flex-col">
										<span className="text-tertiary">
											{t("AdminUsers.modals.totalEvents")}
										</span>
										<span className="font-semibold text-default text-sm">
											{isLoading
												? "..."
												: (userDetail?.total_events_created ?? 0)}
										</span>
									</div>
								</div>

								<div className="flex items-center gap-3 rounded-lg border-thin border-default bg-surface p-3 text-xs">
									<LuCalendar className="size-4 text-primary" />
									<div className="flex flex-col">
										<span className="text-tertiary">
											{t("AdminUsers.modals.joinedDate")}
										</span>
										<span className="font-medium text-default">
											{joinedDate.day} {joinedDate.month} {joinedDate.year}
										</span>
									</div>
								</div>

								<div className="flex items-center gap-3 rounded-lg border-thin border-default bg-surface p-3 text-xs">
									<LuMapPin className="size-4 text-primary" />
									<div className="flex flex-col">
										<span className="text-tertiary">
											{t("AdminUsers.modals.location")}
										</span>
										<span className="font-medium text-default">
											{displayData.location ||
												t("AdminUsers.modals.notSpecified")}
										</span>
									</div>
								</div>

								<div className="flex items-center gap-3 rounded-lg border-thin border-default bg-surface p-3 text-xs">
									<LuMail className="size-4 text-primary" />
									<div className="flex flex-col">
										<span className="text-tertiary">
											{t("AdminUsers.modals.lastUpdated")}
										</span>
										<span className="font-medium text-default">
											{updatedDate.day} {updatedDate.month} {updatedDate.year}
										</span>
									</div>
								</div>
							</div>

							<div className="flex flex-col gap-1.5 rounded-lg border-thin border-default bg-surface p-3 text-xs">
								<span className="font-medium text-tertiary">
									{t("AdminUsers.modals.bio")}
								</span>
								<p className="text-secondary leading-relaxed">
									{displayData.bio || t("AdminUsers.modals.noBio")}
								</p>
							</div>
						</Modal.Body>
					</Modal.Dialog>
				</Modal.Container>
			</Modal.Backdrop>
		</Modal>
	);
};

export default UserDetailsModal;
