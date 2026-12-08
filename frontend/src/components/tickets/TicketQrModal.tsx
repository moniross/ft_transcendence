import { Modal } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { QRCodeSVG } from "qrcode.react";

import { Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import type { UserTicket } from "@/types";

interface TicketQrModalProps {
	ticket: UserTicket | null;
	onClose: () => void;
}

export const TicketQrModal = ({ ticket, onClose }: TicketQrModalProps) => {
	const { t } = useTranslation();
	const checkInUrl = ticket
		? `${window.location.origin}${ROUTES.DASHBOARD_MY_TICKETS}?code=${encodeURIComponent(ticket.ticket_code)}`
		: "";

	return (
		<Modal.Backdrop
			variant="blur"
			isOpen={Boolean(ticket)}
			onOpenChange={(open) => {
				if (!open) {
					onClose();
				}
			}}
		>
			<Modal.Container placement="center" size="sm">
				<Modal.Dialog aria-label={t("MyTickets.qrTitle")}>
					<Modal.Header className="flex flex-col items-start gap-1">
						<h2
							id="ticket-qr-modal-title"
							className="text-lg font-semibold text-default"
						>
							{t("MyTickets.qrTitle")}
						</h2>
						{ticket && <p className="text-sm text-secondary">{ticket.events.title}</p>}
					</Modal.Header>
					<Modal.Body className="flex flex-col items-center gap-4">
						{ticket && (
							<>
								{/* Keep a light background and dark token foreground for scanning in every theme. */}
								<QRCodeSVG
									className="rounded-md"
									value={checkInUrl}
									size={220}
									level="M"
									marginSize={4}
									title={t("MyTickets.qrTitle")}
									bgColor="var(--color-neutral-0)"
									fgColor="var(--color-neutral-900)"
								/>
								<div className="flex w-full flex-col gap-2 text-center">
									<p className="break-all font-mono text-xs text-secondary">
										{ticket.ticket_code}
									</p>
								</div>
								<p className="text-center text-sm text-secondary">
									{t("MyTickets.qrHint")}
								</p>
							</>
						)}
					</Modal.Body>
					<Modal.Footer>
						<Button variant="secondary" onClick={onClose}>
							{t("MyTickets.close")}
						</Button>
					</Modal.Footer>
				</Modal.Dialog>
			</Modal.Container>
		</Modal.Backdrop>
	);
};

export default TicketQrModal;
