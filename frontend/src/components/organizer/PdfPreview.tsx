import { useState } from "react";
import { useObjectUrl } from "@reactuses/core";
import { useTranslation } from "react-i18next";
import { LuExternalLink, LuEye, LuEyeOff, LuFileText, LuTrash2, LuUpload } from "react-icons/lu";

import { Button } from "@/components/ui";
import { formatFileSize } from "@/validations/fileValidation";

type PdfPreviewProps = {
	file: File;
	onChangeFile: () => void;
	onRemoveFile: () => void;
};

export const PdfPreview = ({ file, onChangeFile, onRemoveFile }: PdfPreviewProps) => {
	const { t } = useTranslation();
	const [showPreview, setShowPreview] = useState(true);
	const previewUrl = useObjectUrl(file ?? undefined);

	return (
		<div className="flex flex-col gap-3 rounded-xl border border-default bg-surface p-4">
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex min-w-0 items-center gap-3">
					<div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-default bg-surface-raised text-primary">
						<LuFileText className="size-5" aria-hidden="true" />
					</div>
					<div className="min-w-0">
						<p className="truncate text-sm font-medium text-default">{file.name}</p>
						<p className="text-xs text-secondary">{formatFileSize(file.size)}</p>
					</div>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						variant="secondary"
						size="sm"
						onClick={() => setShowPreview((prev) => !prev)}
					>
						{showPreview ? (
							<LuEyeOff className="size-3.5" aria-hidden="true" />
						) : (
							<LuEye className="size-3.5" aria-hidden="true" />
						)}
						{showPreview
							? t("BecomeOrganizer.documentHidePreview")
							: t("BecomeOrganizer.documentShowPreview")}
					</Button>

					<Button
						type="button"
						variant="ghost"
						size="sm"
						isDisabled={!previewUrl}
						onClick={() =>
							previewUrl && window.open(previewUrl, "_blank", "noopener,noreferrer")
						}
						aria-label={t("BecomeOrganizer.documentOpenInNewTab")}
					>
						<LuExternalLink className="size-3.5" aria-hidden="true" />
					</Button>

					<Button type="button" variant="secondary" size="sm" onClick={onChangeFile}>
						<LuUpload className="size-3.5" aria-hidden="true" />
						{t("BecomeOrganizer.documentChange")}
					</Button>

					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={onRemoveFile}
						className="text-xs text-danger hover:bg-danger-soft"
					>
						<LuTrash2 className="size-3.5" aria-hidden="true" />
						{t("BecomeOrganizer.documentRemove")}
					</Button>
				</div>
			</div>

			{showPreview && previewUrl && (
				<iframe
					src={previewUrl}
					title={t("BecomeOrganizer.documentPreviewTitle")}
					className="h-80 w-full rounded-lg border border-default bg-surface-raised"
				/>
			)}
		</div>
	);
};

export default PdfPreview;
