import { AlertDialog, Label, ListBox, Select } from "@heroui/react";
import { Button } from "@/components/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { AdminUserView, UserRole } from "@/types";

interface ChangeRoleModalProps {
	user: AdminUserView | null;
	isUpdating: boolean;
	onClose: () => void;
	onConfirm: (user: AdminUserView, newRole: UserRole) => void;
}

export const ChangeRoleModal = ({ user, isUpdating, onClose, onConfirm }: ChangeRoleModalProps) => {
	const { t } = useTranslation();
	const [selectedRole, setSelectedRole] = useState<UserRole>(user?.user_role ?? "USER");
	const [prevUserId, setPrevUserId] = useState(user?.id);

	if (user && user.id !== prevUserId) {
		setPrevUserId(user.id);
		setSelectedRole(user.user_role);
	}

	if (!user) {
		return null;
	}

	return (
		<AlertDialog
			isOpen={user !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen) {
					onClose();
				}
			}}
		>
			<AlertDialog.Backdrop variant="opaque">
				<AlertDialog.Container size="md" placement="center">
					<AlertDialog.Dialog
						role="alertdialog"
						className="rounded-xl border-thin border-default bg-surface-overlay p-6 shadow-raised"
					>
						<AlertDialog.CloseTrigger />
						<AlertDialog.Header>
							<AlertDialog.Icon />
							<h3
								id="change-role-title"
								className="font-display text-lg font-bold text-default"
							>
								{t("AdminUsers.modals.changeRoleTitle")}
							</h3>
						</AlertDialog.Header>

						<AlertDialog.Body className="flex flex-col gap-4">
							<p
								id="change-role-description"
								className="text-sm text-secondary leading-relaxed"
							>
								{t("AdminUsers.modals.changeRoleMessage", {
									name: user.display_name,
								})}
							</p>

							<Select
								className="w-full"
								value={selectedRole}
								onChange={(val) => {
									if (val) {
										setSelectedRole(String(val) as UserRole);
									}
								}}
							>
								<Label className="text-xs font-medium text-tertiary">
									{t("AdminUsers.filters.roleLabel")}
								</Label>
								<Select.Trigger className="h-10 border border-default text-sm bg-surface">
									<Select.Value />
									<Select.Indicator />
								</Select.Trigger>
								<Select.Popover className="border border-default bg-surface shadow-raised rounded-xl p-1 z-50">
									<ListBox>
										<ListBox.Item
											id="USER"
											textValue={`${t("AdminUsers.filters.roleUser")} (USER)`}
										>
											{t("AdminUsers.filters.roleUser")} (USER)
											<ListBox.ItemIndicator />
										</ListBox.Item>
										<ListBox.Item
											id="ORGANIZER"
											textValue={`${t("AdminUsers.filters.roleOrganizer")} (ORGANIZER)`}
										>
											{t("AdminUsers.filters.roleOrganizer")} (ORGANIZER)
											<ListBox.ItemIndicator />
										</ListBox.Item>
										<ListBox.Item
											id="ADMIN"
											textValue={`${t("AdminUsers.filters.roleAdmin")} (ADMIN)`}
										>
											{t("AdminUsers.filters.roleAdmin")} (ADMIN)
											<ListBox.ItemIndicator />
										</ListBox.Item>
									</ListBox>
								</Select.Popover>
							</Select>
						</AlertDialog.Body>

						<AlertDialog.Footer className="flex justify-end gap-3 mt-2">
							<Button
								variant="secondary"
								size="sm"
								isDisabled={isUpdating}
								onClick={onClose}
							>
								{t("AdminUsers.modals.cancel")}
							</Button>
							<Button
								variant="primary"
								size="sm"
								isPending={isUpdating}
								isDisabled={isUpdating || selectedRole === user.user_role}
								onClick={() => onConfirm(user, selectedRole)}
							>
								{isUpdating
									? t("AdminUsers.modals.savingRole")
									: t("AdminUsers.modals.saveRole")}
							</Button>
						</AlertDialog.Footer>
					</AlertDialog.Dialog>
				</AlertDialog.Container>
			</AlertDialog.Backdrop>
		</AlertDialog>
	);
};

export default ChangeRoleModal;
