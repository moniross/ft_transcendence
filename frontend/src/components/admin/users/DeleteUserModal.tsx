import { AlertDialog } from "@heroui/react";
import { Button } from "@/components/ui";
import { useTranslation } from "react-i18next";
import type { AdminUserView } from "@/types";

interface DeleteUserModalProps {
	user: AdminUserView | null;
	isDeleting: boolean;
	onClose: () => void;
	onConfirm: (user: AdminUserView) => void;
}

export const DeleteUserModal = ({ user, isDeleting, onClose, onConfirm }: DeleteUserModalProps) => {
	const { t } = useTranslation();

	if (!user) {
		return null;
	}

	return (
		<AlertDialog
			isOpen={user !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen && !isDeleting) {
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
								id="delete-user-dialog-title"
								className="font-display text-lg font-bold text-default"
							>
								{t("AdminUsers.modals.deleteTitle")}
							</h3>
						</AlertDialog.Header>

						<AlertDialog.Body>
							<p
								id="delete-user-dialog-description"
								className="text-sm text-secondary leading-relaxed"
							>
								{t("AdminUsers.modals.deleteMessage", {
									name: user.display_name,
									email: user.email,
								})}
							</p>
						</AlertDialog.Body>

						<AlertDialog.Footer className="flex justify-end gap-3">
							<Button
								variant="secondary"
								size="sm"
								isDisabled={isDeleting}
								onClick={onClose}
							>
								{t("AdminUsers.modals.cancel")}
							</Button>
							<Button
								variant="danger"
								size="sm"
								isPending={isDeleting}
								isDisabled={isDeleting}
								onClick={() => onConfirm(user)}
							>
								{isDeleting
									? t("AdminUsers.modals.deletingUser")
									: t("AdminUsers.actions.delete")}
							</Button>
						</AlertDialog.Footer>
					</AlertDialog.Dialog>
				</AlertDialog.Container>
			</AlertDialog.Backdrop>
		</AlertDialog>
	);
};

export default DeleteUserModal;
