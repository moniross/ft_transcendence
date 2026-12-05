import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuExternalLink, LuFileText, LuTrash2 } from "react-icons/lu";

import { Alert, Button, Chip } from "@/components/ui";
import { useLanguage } from "@/hooks";
import { fetchPrivateFileBlob } from "@/services/fileService";
import type { OrganizerApplication, OrganizerApplicationStatusType } from "@/types";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate } from "@/utils/formatDate";

type OrganizerApplicationStatusProps = {
	application: OrganizerApplication;
	isWithdrawing: boolean;
	onWithdraw: () => void;
};

const STATUS_CHIP_COLOR: Record<OrganizerApplicationStatusType, "warning" | "success" | "danger"> =
	{
		pending: "warning",
		approved: "success",
		rejected: "danger",
	};

export const OrganizerApplicationStatus = ({
	application,
	isWithdrawing,
	onWithdraw,
}: OrganizerApplicationStatusProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const [isOpeningPdf, setIsOpeningPdf] = useState(false);
	const [pdfError, setPdfError] = useState<string | null>(null);

	const submittedDate = formatDate(application.submitted_at, language);
	const formattedDate = `${submittedDate.day} ${submittedDate.month} ${submittedDate.year}, ${submittedDate.time}`;

	const handleOpenPdf = async () => {
		setIsOpeningPdf(true);
		setPdfError(null);
		try {
			const blob = await fetchPrivateFileBlob(application.document_path);
			const objectUrl = URL.createObjectURL(blob);
			window.open(objectUrl, "_blank", "noopener,noreferrer");
			window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
		} catch (err) {
			setPdfError(getApiErrorMessage(err, t("BecomeOrganizer.openPdfError")));
		} finally {
			setIsOpeningPdf(false);
		}
	};

	return (
		<div className="flex flex-col gap-5 rounded-xl border-thin border-default bg-surface-raised p-6 shadow-raised md:p-8">
			<div className="flex flex-wrap items-center justify-between gap-3 border-b-thin border-secondary pb-4">
				<div>
					<h2 className="font-display text-lg font-semibold text-default">
						{t("BecomeOrganizer.statusCardTitle")}
					</h2>
					<p className="text-xs text-secondary">
						{t("BecomeOrganizer.submittedOn", { date: formattedDate })}
					</p>
				</div>

				<Chip color={STATUS_CHIP_COLOR[application.status]} variant="soft" size="sm">
					{t(`BecomeOrganizer.status.${application.status}`)}
				</Chip>
			</div>

			{pdfError && (
				<Alert variant="danger" onClose={() => setPdfError(null)}>
					{pdfError}
				</Alert>
			)}

			<div className="flex flex-col gap-1.5">
				<p className="text-xs font-medium uppercase tracking-wide text-secondary">
					{t("BecomeOrganizer.reasonLabel")}
				</p>
				<p className="whitespace-pre-wrap rounded-lg border border-default bg-surface p-3 text-sm text-default">
					{application.reason}
				</p>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 border-t-thin border-secondary pt-4">
				<Button
					type="button"
					variant="secondary"
					size="sm"
					isPending={isOpeningPdf}
					isDisabled={isOpeningPdf || isWithdrawing}
					onClick={() => void handleOpenPdf()}
				>
					<LuFileText className="size-4" aria-hidden="true" />
					{t("BecomeOrganizer.openSubmittedPdf")}
					<LuExternalLink className="size-3.5" aria-hidden="true" />
				</Button>

				{application.status === "pending" && (
					<Button
						type="button"
						variant="danger-soft"
						size="sm"
						isPending={isWithdrawing}
						isDisabled={isWithdrawing || isOpeningPdf}
						onClick={onWithdraw}
					>
						<LuTrash2 className="size-4" aria-hidden="true" />
						{t("BecomeOrganizer.withdraw")}
					</Button>
				)}
			</div>
		</div>
	);
};

export default OrganizerApplicationStatus;
