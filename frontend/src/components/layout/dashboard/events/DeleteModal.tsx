import { Button } from "@/components/ui";
import { useTranslation } from "react-i18next";
import { AlertDialog } from "@heroui/react";
import type { OrganizerEvent } from "@/types";

interface DeleteModalProps {
	event: OrganizerEvent | null;
	isDeleting: boolean;
	onClose: () => void;
	onConfirm: (id: string) => void;
}

export const DeleteModal = ({ event, isDeleting, onClose, onConfirm }: DeleteModalProps) => {
	const { t } = useTranslation();

	return (
		<AlertDialog
			isOpen={event !== null}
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
								id="delete-dialog-title"
								className="font-display text-lg font-bold text-default"
							>
								{t("DeleteModal.modalDeleteTitle")}
							</h3>
						</AlertDialog.Header>

						<AlertDialog.Body>
							<p
								id="delete-dialog-description"
								className="text-sm text-secondary leading-relaxed"
							>
								{t("DeleteModal.modalDeleteMessage", {
									title: event?.title,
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
								{t("DeleteModal.modalCancel")}
							</Button>
							<Button
								variant="danger"
								size="sm"
								isPending={isDeleting}
								isDisabled={isDeleting}
								onClick={() => event && onConfirm(event.id)}
							>
								{isDeleting
									? t("DeleteModal.modalDeleting")
									: t("DeleteModal.modalDelete")}
							</Button>
						</AlertDialog.Footer>
					</AlertDialog.Dialog>
				</AlertDialog.Container>
			</AlertDialog.Backdrop>
		</AlertDialog>
	);
};
