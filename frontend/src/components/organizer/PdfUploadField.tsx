import { useRef, type ChangeEvent } from "react";
import { Accordion, Input, Label } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuFileUp, LuInfo } from "react-icons/lu";

import { Button } from "@/components/ui";
import { MAX_PDF_SIZE_MB, validatePdfFile } from "@/validations/fileValidation";

import { PdfPreview } from "./PdfPreview";

type PdfUploadFieldProps = {
	file: File | null;
	error?: string;
	onSelectFile: (file: File) => void;
	onRemoveFile: () => void;
	onValidationError: (message: string) => void;
};

export const PdfUploadField = ({
	file,
	error,
	onSelectFile,
	onRemoveFile,
	onValidationError,
}: PdfUploadFieldProps) => {
	const { t } = useTranslation();
	const fileInputRef = useRef<HTMLInputElement>(null);

	const pdfChecklist = [
		t("BecomeOrganizer.pdfGuideItemIdentity"),
		t("BecomeOrganizer.pdfGuideItemActivity"),
		t("BecomeOrganizer.pdfGuideItemExperience"),
	];

	const openFilePicker = () => {
		if (!fileInputRef.current) {
			return;
		}
		fileInputRef.current.value = "";
		fileInputRef.current.click();
	};

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const selectedFile = event.target.files?.[0] ?? null;
		event.target.value = "";
		if (!selectedFile) {
			return;
		}

		const validationError = validatePdfFile(selectedFile);
		if (validationError) {
			const messageByError = {
				empty: t("BecomeOrganizer.documentEmpty"),
				type: t("BecomeOrganizer.documentInvalidType"),
				size: t("BecomeOrganizer.documentTooLarge", { maxSize: MAX_PDF_SIZE_MB }),
			};
			onValidationError(messageByError[validationError]);
			return;
		}

		onSelectFile(selectedFile);
	};

	return (
		<div className="flex w-full flex-col gap-3">
			<Label htmlFor="organizer-application-pdf" isRequired isInvalid={Boolean(error)}>
				{t("BecomeOrganizer.documentLabel")}
			</Label>

			<Accordion className="rounded-xl border border-default bg-surface px-4">
				<Accordion.Item id="pdf-requirements">
					<Accordion.Heading>
						<Accordion.Trigger className="flex w-full items-center justify-between gap-3 py-3 text-start text-sm font-medium text-default transition-colors hover:text-primary focus:outline-none">
							<span className="flex items-center gap-2">
								<LuInfo
									className="size-4 shrink-0 text-primary"
									aria-hidden="true"
								/>
								{t("BecomeOrganizer.pdfGuideTitle")}
							</span>
							<Accordion.Indicator className="size-4 shrink-0 text-secondary transition-transform duration-200 group-data-expanded:rotate-180" />
						</Accordion.Trigger>
					</Accordion.Heading>
					<Accordion.Panel>
						<Accordion.Body className="pb-4 text-xs leading-relaxed text-secondary">
							<p className="mb-2">{t("BecomeOrganizer.pdfGuideIntro")}</p>
							<ul className="list-disc space-y-1 ps-5">
								{pdfChecklist.map((item, index) => (
									<li key={index}>{item}</li>
								))}
							</ul>
						</Accordion.Body>
					</Accordion.Panel>
				</Accordion.Item>
			</Accordion>

			<Input
				ref={fileInputRef}
				id="organizer-application-pdf"
				name="document"
				type="file"
				accept="application/pdf,.pdf"
				onChange={handleFileChange}
				className="hidden"
			/>

			{file ? (
				<PdfPreview file={file} onChangeFile={openFilePicker} onRemoveFile={onRemoveFile} />
			) : (
				<Button
					type="button"
					variant="ghost"
					onClick={openFilePicker}
					className={`flex h-auto w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-surface p-6 text-center transition-colors hover:border-primary/60 hover:bg-surface-raised ${
						error ? "border-danger" : "border-default"
					}`}
				>
					<div className="rounded-full border border-default bg-surface-raised p-3 text-primary shadow-xs">
						<LuFileUp className="size-5" aria-hidden="true" />
					</div>
					<p className="text-sm font-semibold text-default">
						{t("BecomeOrganizer.documentChoose")}
					</p>
					<p className="text-xs text-secondary">
						{t("BecomeOrganizer.documentHint", { maxSize: MAX_PDF_SIZE_MB })}
					</p>
				</Button>
			)}

			{error && (
				<p role="alert" className="text-xs text-danger">
					{error}
				</p>
			)}
		</div>
	);
};

export default PdfUploadField;
