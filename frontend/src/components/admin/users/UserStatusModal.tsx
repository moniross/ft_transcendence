import { AlertDialog } from "@heroui/react";
import { Button } from "@/components/ui";
import { useTranslation } from "react-i18next";
import type { AdminUserView } from "@/types";

interface UserStatusModalProps {
	user: AdminUserView | null;
	isUpdating: boolean;
	onClose: () => void;
	onConfirm: (user: AdminUserView) => void;
}

export const UserStatusModal = ({ user, isUpdating, onClose, onConfirm }: UserStatusModalProps) => {
	const { t } = useTranslation();

	if (!user) {
		return null;
	}

	const isDeactivating = user.is_active;

	return (
		<AlertDialog.Backdrop
			variant="opaque"
			isOpen={user !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen) {
					onClose();
				}
			}}
		>
			<AlertDialog.Container size="md" placement="center">
				<AlertDialog.Dialog className="rounded-xl border-thin border-default bg-surface-overlay p-6 shadow-raised">
					<AlertDialog.CloseTrigger />
					<AlertDialog.Header>
						<AlertDialog.Icon />
						<AlertDialog.Heading className="font-display text-lg font-bold text-default">
							{isDeactivating
								? t("AdminUsers.modals.deactivateTitle")
								: t("AdminUsers.modals.activateTitle")}
						</AlertDialog.Heading>
					</AlertDialog.Header>

					<AlertDialog.Body>
						<p
							id="status-dialog-description"
							className="text-sm text-secondary leading-relaxed"
						>
							{isDeactivating
								? t("AdminUsers.modals.deactivateMessage", {
										name: user.display_name,
									})
								: t("AdminUsers.modals.activateMessage", {
										name: user.display_name,
									})}
						</p>
					</AlertDialog.Body>

					<AlertDialog.Footer className="flex justify-end gap-3">
						<Button
							variant="secondary"
							size="sm"
							isDisabled={isUpdating}
							onClick={onClose}
						>
							{t("AdminUsers.modals.cancel")}
						</Button>
						<Button
							variant={isDeactivating ? "danger" : "primary"}
							size="sm"
							isPending={isUpdating}
							isDisabled={isUpdating}
							onClick={() => onConfirm(user)}
						>
							{isDeactivating
								? t("AdminUsers.actions.deactivate")
								: t("AdminUsers.actions.activate")}
						</Button>
					</AlertDialog.Footer>
				</AlertDialog.Dialog>
			</AlertDialog.Container>
		</AlertDialog.Backdrop>
	);
};

export default UserStatusModal;
