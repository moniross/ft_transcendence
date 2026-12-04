import { AlertDialog } from "@heroui/react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui";
import type { UserTicket } from "@/types";

interface CancelTicketModalProps {
	ticket: UserTicket | null;
	isCancelling: boolean;
	errorMessage: string | null;
	onClose: () => void;
	onConfirm: (id: string) => void;
}

export const CancelTicketModal = ({
	ticket,
	isCancelling,
	errorMessage,
	onClose,
	onConfirm,
}: CancelTicketModalProps) => {
	const { t } = useTranslation();

	return (
		<AlertDialog
			isOpen={ticket !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen && !isCancelling) {
					onClose();
				}
			}}
		>
			<AlertDialog.Backdrop variant="opaque">
				<AlertDialog.Container size="md" placement="center">
					<AlertDialog.Dialog
						role="alertdialog"
						aria-labelledby="cancel-ticket-dialog-title"
						aria-describedby="cancel-ticket-dialog-description"
						className="rounded-xl border-thin border-default bg-surface-overlay p-6 shadow-raised"
					>
						<AlertDialog.CloseTrigger aria-label={t("MyTickets.close")} />
						<AlertDialog.Header>
							<AlertDialog.Icon />
							<h3
								id="cancel-ticket-dialog-title"
								className="font-display text-lg font-bold text-default"
							>
								{t("MyTickets.cancelDialogTitle")}
							</h3>
						</AlertDialog.Header>

						<AlertDialog.Body>
							<p
								id="cancel-ticket-dialog-description"
								className="text-sm text-secondary leading-relaxed"
							>
								{t("MyTickets.cancelDialogMessage", {
									title: ticket?.events.title,
								})}
							</p>
							{Number(ticket?.amount_paid ?? 0) > 0 && (
								<p className="mt-2 text-sm text-secondary leading-relaxed">
									{t("MyTickets.cancelDialogNonRefundable")}
								</p>
							)}
							{errorMessage && (
								<p role="alert" className="mt-3 text-sm text-danger">
									{errorMessage}
								</p>
							)}
						</AlertDialog.Body>

						<AlertDialog.Footer className="flex justify-end gap-3">
							<Button
								variant="secondary"
								size="sm"
								isDisabled={isCancelling}
								onClick={onClose}
							>
								{t("MyTickets.cancelDialogKeep")}
							</Button>
							<Button
								variant="danger"
								size="sm"
								isPending={isCancelling}
								isDisabled={isCancelling}
								onClick={() => ticket && onConfirm(ticket.id)}
							>
								{isCancelling
									? t("MyTickets.cancelDialogCancelling")
									: t("MyTickets.cancelDialogConfirm")}
							</Button>
						</AlertDialog.Footer>
					</AlertDialog.Dialog>
				</AlertDialog.Container>
			</AlertDialog.Backdrop>
		</AlertDialog>
	);
};

export default CancelTicketModal;
