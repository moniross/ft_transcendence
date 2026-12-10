import { useTranslation } from "react-i18next";
import { AlertDialog } from "@heroui/react";
import { Button } from "@/components/ui";
import type { AdminEventDetail } from "@/types";

interface SuspendEventModalProps {
	event: AdminEventDetail | null;
	isSubmitting: boolean;
	onClose: () => void;
	onConfirm: (id: string) => void;
}

export const SuspendEventModal = ({
	event,
	isSubmitting,
	onClose,
	onConfirm,
}: SuspendEventModalProps) => {
	const { t } = useTranslation();

	if (!event) {
		return null;
	}

	return (
		<AlertDialog.Backdrop
			variant="opaque"
			isOpen={event !== null}
			onOpenChange={(isOpen) => {
				if (!isOpen && !isSubmitting) {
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
							{t("AdminEvents.suspendModalTitle")}
						</AlertDialog.Heading>
					</AlertDialog.Header>

					<AlertDialog.Body>
						<p
							id="suspend-dialog-description"
							className="text-sm text-secondary leading-relaxed"
						>
							{t("AdminEvents.suspendModalMessage", { title: event.title })}
						</p>
					</AlertDialog.Body>

					<AlertDialog.Footer className="flex justify-end gap-3 pt-4">
						<Button
							variant="secondary"
							size="sm"
							isDisabled={isSubmitting}
							onClick={onClose}
						>
							{t("AdminEvents.cancel")}
						</Button>
						<Button
							variant="danger"
							size="sm"
							isPending={isSubmitting}
							isDisabled={isSubmitting}
							onClick={() => onConfirm(event.id)}
						>
							{t("AdminEvents.confirmSuspend")}
						</Button>
					</AlertDialog.Footer>
				</AlertDialog.Dialog>
			</AlertDialog.Container>
		</AlertDialog.Backdrop>
	);
};
