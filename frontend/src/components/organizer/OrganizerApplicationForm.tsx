import { useState, type SyntheticEvent } from "react";
import { FieldError, Form, Label, TextArea, TextField } from "@heroui/react";
import { useTranslation } from "react-i18next";
import { LuSend } from "react-icons/lu";

import { Alert, Button, ProgressBar } from "@/components/ui";
import { useSubmitOrganizerApplication } from "@/hooks";
import type { OrganizerApplication } from "@/types";

import { PdfUploadField } from "./PdfUploadField";

type FormErrors = {
	reason?: string;
	document?: string;
};

type OrganizerApplicationFormProps = {
	onSubmitted: (application: OrganizerApplication) => void;
};

export const OrganizerApplicationForm = ({ onSubmitted }: OrganizerApplicationFormProps) => {
	const { t } = useTranslation();
	const [reason, setReason] = useState("");
	const [pdfFile, setPdfFile] = useState<File | null>(null);
	const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
	const { isSubmitting, uploadProgress, submitError, clearSubmitError, submitApplication } =
		useSubmitOrganizerApplication();

	const handleSelectFile = (file: File) => {
		setPdfFile(file);
		setFieldErrors((prev) => ({ ...prev, document: undefined }));
	};

	const handleRemoveFile = () => {
		setPdfFile(null);
	};

	const handleValidationError = (message: string) => {
		setFieldErrors((prev) => ({ ...prev, document: message }));
	};

	const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
		event.preventDefault();
		clearSubmitError();

		const errors: FormErrors = {};
		if (!reason.trim()) {
			errors.reason = t("BecomeOrganizer.reasonRequired");
		}
		if (!pdfFile) {
			errors.document = t("BecomeOrganizer.documentRequired");
		}

		if (errors.reason || errors.document || !pdfFile) {
			setFieldErrors(errors);
			return;
		}

		setFieldErrors({});
		const application = await submitApplication(reason.trim(), pdfFile);
		if (application) {
			setReason("");
			setPdfFile(null);
			onSubmitted(application);
		}
	};

	return (
		<Form
			validationBehavior="aria"
			onSubmit={(event) => void handleSubmit(event)}
			className="flex flex-col gap-5 rounded-xl border-thin border-default bg-surface-raised p-6 shadow-raised md:p-8"
		>
			<h2 className="w-full border-b-thin border-secondary pb-5 font-display text-lg font-semibold text-default">
				{t("BecomeOrganizer.formTitle")}
			</h2>

			{submitError && (
				<Alert variant="danger" onClose={clearSubmitError}>
					{submitError}
				</Alert>
			)}

			<TextField
				isRequired
				isDisabled={isSubmitting}
				isInvalid={Boolean(fieldErrors.reason)}
				className="w-full"
			>
				<Label>{t("BecomeOrganizer.reasonLabel")}</Label>
				<TextArea
					name="reason"
					rows={5}
					maxLength={1000}
					value={reason}
					onChange={(event) => {
						setReason(event.target.value);
						if (fieldErrors.reason) {
							setFieldErrors((prev) => ({ ...prev, reason: undefined }));
						}
					}}
					variant="secondary"
					placeholder={t("BecomeOrganizer.reasonPlaceholder")}
					className="max-h-40 overflow-y-auto border border-default"
				/>
				<FieldError>{fieldErrors.reason}</FieldError>
			</TextField>

			<PdfUploadField
				file={pdfFile}
				error={fieldErrors.document}
				onSelectFile={handleSelectFile}
				onRemoveFile={handleRemoveFile}
				onValidationError={handleValidationError}
			/>

			<ProgressBar value={uploadProgress} label={t("BecomeOrganizer.uploading")} />

			<div className="flex w-full flex-col gap-3 border-t-thin border-secondary pt-5 sm:flex-row sm:items-center sm:justify-between">
				<p className="text-xs text-tertiary">{t("BecomeOrganizer.privacyNote")}</p>

				<Button type="submit" isPending={isSubmitting} isDisabled={isSubmitting}>
					{t("BecomeOrganizer.submit")}
					<LuSend className="rtl:-scale-x-100" />
				</Button>
			</div>
		</Form>
	);
};

export default OrganizerApplicationForm;
