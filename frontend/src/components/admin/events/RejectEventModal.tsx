import { useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertDialog } from "@heroui/react";
import { z } from "zod";
import { Button } from "@/components/ui";
import type { AdminEventDetail } from "@/types";

interface RejectEventModalProps {
	event: AdminEventDetail | null;
	isSubmitting: boolean;
	onClose: () => void;
	onConfirm: (id: string, reason: string) => void;
}

export const RejectEventModal = ({
	event,
	isSubmitting,
	onClose,
	onConfirm,
}: RejectEventModalProps) => {
	const { t } = useTranslation();
	const [reason, setReason] = useState("");
	const [error, setError] = useState<string | null>(null);

	const reasonSchema = z
		.string()
		.trim()
		.min(1, t("AdminEvents.reasonRequired"))
		.min(5, t("AdminEvents.reasonMinLength"))
		.max(500, t("AdminEvents.reasonMaxLength"));

	const handleConfirm = () => {
		const result = reasonSchema.safeParse(reason);
		if (!result.success) {
			setError(result.error.issues[0].message);
			return;
		}
		if (event) {
			onConfirm(event.id, result.data);
		}
	};

	const handleClose = () => {
		setReason("");
		setError(null);
		onClose();
	};

	if (!event) {
		return null;
	}

	return (
		<AlertDialog
			isOpen={event !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen && !isSubmitting) {
					handleClose();
				}
			}}
		>
			<AlertDialog.Backdrop variant="opaque">
				<AlertDialog.Container size="md" placement="center">
					<AlertDialog.Dialog
						role="alertdialog"
						aria-labelledby="reject-dialog-title"
						aria-describedby="reject-dialog-description"
						className="rounded-xl border-thin border-default bg-surface-overlay p-6 shadow-raised"
					>
						<AlertDialog.CloseTrigger />
						<AlertDialog.Header>
							<AlertDialog.Icon />
							<h3
								id="reject-dialog-title"
								className="font-display text-lg font-bold text-default"
							>
								{t("AdminEvents.rejectModalTitle")}
							</h3>
						</AlertDialog.Header>

						<AlertDialog.Body className="space-y-4">
							<p
								id="reject-dialog-description"
								className="text-sm text-secondary leading-relaxed"
							>
								{t("AdminEvents.rejectModalMessage", { title: event.title })}
							</p>

							<div className="flex flex-col gap-1.5">
								<label
									htmlFor="rejection-reason"
									className="text-xs font-medium text-default"
								>
									{t("AdminEvents.reasonLabel")}
								</label>
								<textarea
									id="rejection-reason"
									rows={3}
									value={reason}
									onChange={(e) => {
										setReason(e.target.value);
										if (error) {
											setError(null);
										}
									}}
									placeholder={t("AdminEvents.reasonPlaceholder")}
									className="w-full rounded-lg border-thin border-default bg-surface-raised p-3 text-sm text-default placeholder:text-tertiary focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary resize-none"
								/>
								{error && <span className="text-xs text-danger">{error}</span>}
							</div>
						</AlertDialog.Body>

						<AlertDialog.Footer className="flex justify-end gap-3 pt-4">
							<Button
								variant="secondary"
								size="sm"
								isDisabled={isSubmitting}
								onClick={handleClose}
							>
								{t("AdminEvents.cancel")}
							</Button>
							<Button
								variant="danger"
								size="sm"
								isPending={isSubmitting}
								isDisabled={isSubmitting}
								onClick={handleConfirm}
							>
								{t("AdminEvents.confirmReject")}
							</Button>
						</AlertDialog.Footer>
					</AlertDialog.Dialog>
				</AlertDialog.Container>
			</AlertDialog.Backdrop>
		</AlertDialog>
	);
};
