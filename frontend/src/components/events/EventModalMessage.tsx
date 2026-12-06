import type { ReactNode } from "react";
import { Modal } from "@heroui/react";
import { useTranslation } from "react-i18next";

export interface EventModalMessageProps {
	children: ReactNode;
	label: string;
}

export const EventModalMessage = ({ children }: EventModalMessageProps) => {
	const { t } = useTranslation();

	return (
		<Modal.Backdrop variant="blur">
			<Modal.Container placement="center" size="sm">
				<Modal.Dialog className="rounded-lg border-thin border-default bg-surface-overlay text-start text-default shadow-overlay">
					<Modal.CloseTrigger aria-label={t("EventDetails.close")} />
					<Modal.Body className="flex flex-col gap-3 p-6">{children}</Modal.Body>
				</Modal.Dialog>
			</Modal.Container>
		</Modal.Backdrop>
	);
};

export default EventModalMessage;
