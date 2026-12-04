import type { ReactNode } from "react";
import { useId } from "react";
import { Modal } from "@heroui/react";
import { useTranslation } from "react-i18next";

export interface EventModalMessageProps {
	children: ReactNode;
	label: string;
}

export const EventModalMessage = ({ children, label }: EventModalMessageProps) => {
	const { t } = useTranslation();
	const headingId = useId();

	return (
		<Modal.Backdrop variant="blur">
			<Modal.Container placement="center" size="sm">
				<Modal.Dialog
					aria-labelledby={headingId}
					className="rounded-lg border-thin border-default bg-surface-overlay text-start text-default shadow-overlay"
				>
					<Modal.Heading id={headingId} className="sr-only">
						{label}
					</Modal.Heading>
					<Modal.CloseTrigger aria-label={t("EventDetails.close")} />
					<Modal.Body className="flex flex-col gap-3 p-6">{children}</Modal.Body>
				</Modal.Dialog>
			</Modal.Container>
		</Modal.Backdrop>
	);
};

export default EventModalMessage;
