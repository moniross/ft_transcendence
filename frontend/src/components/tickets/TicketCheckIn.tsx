import { FieldError, Form, Input, Label, TextField } from "@heroui/react";
import axios from "axios";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Alert, Button } from "@/components/ui";
import { useCheckInTicket } from "@/hooks";
import type { OrganizerTicket } from "@/types";
import { getCheckInSchema } from "@/validations/ticketValidation";

interface TicketCheckInProps {
	className?: string;
	showHeading?: boolean;
}

export const TicketCheckIn = ({ className, showHeading = true }: TicketCheckInProps) => {
	const { t } = useTranslation();
	const [code, setCode] = useState("");
	const [fieldError, setFieldError] = useState<string | null>(null);
	const [result, setResult] = useState<OrganizerTicket | null>(null);
	const [error, setError] = useState<string | null>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const mutation = useCheckInTicket();

	const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (mutation.isPending) {
			return;
		}
		setResult(null);
		setError(null);
		const validation = getCheckInSchema(t).safeParse({ ticketCode: code });
		if (!validation.success) {
			setFieldError(validation.error.issues[0]?.message ?? t("CheckIn.invalidCode"));
			return;
		}

		setFieldError(null);
		mutation.mutate(validation.data.ticketCode, {
			onSuccess: (ticket) => {
				setResult(ticket);
				setCode("");
				inputRef.current?.focus();
			},
			onError: (caughtError) => {
				const status = axios.isAxiosError(caughtError)
					? caughtError.response?.status
					: undefined;
				switch (status) {
					case 400:
						setError(t("CheckIn.notOpen"));
						break;
					case 403:
						setError(t("CheckIn.forbidden"));
						break;
					case 404:
						setError(t("CheckIn.notFound"));
						break;
					case 409:
						setError(t("CheckIn.alreadyUsed"));
						break;
					default:
						setError(t("CheckIn.error"));
				}
				inputRef.current?.select();
			},
		});
	};

	return (
		<section className={className}>
			<div className="rounded-lg border-thin border-default bg-surface-raised p-4 shadow-raised">
				{showHeading && (
					<>
						<h2 className="font-display text-lg font-bold text-default">
							{t("CheckIn.title")}
						</h2>
						<p className="text-sm text-secondary">{t("CheckIn.description")}</p>
					</>
				)}

				<Form validationBehavior="aria" className="mt-4 space-y-4" onSubmit={handleSubmit}>
					<TextField isInvalid={!!fieldError} isRequired>
						<Label className="text-md font-medium text-default">
							{t("CheckIn.codeLabel")}
						</Label>
						<Input
							ref={inputRef}
							name="ticketCode"
							autoComplete="off"
							placeholder={t("CheckIn.codePlaceholder")}
							value={code}
							onChange={(event) => setCode(event.target.value)}
							className="h-11 text-md border border-default"
							spellCheck={false}
							autoCapitalize="off"
							autoCorrect="off"
							maxLength={40}
							dir="ltr"
						/>
						<FieldError>{fieldError}</FieldError>
					</TextField>

					<Button type="submit" isPending={mutation.isPending}>
						{mutation.isPending ? t("CheckIn.submitting") : t("CheckIn.submit")}
					</Button>
				</Form>

				{result && (
					<div role="status" className="mt-4">
						<Alert variant="success" title={t("CheckIn.successTitle")}>
							{t("CheckIn.successMessage", {
								name: `${result.first_name} ${result.last_name}`,
								email: result.email,
							})}
						</Alert>
					</div>
				)}
				{error && (
					<div role="alert" className="mt-4">
						<Alert variant="danger" title={t("CheckIn.errorTitle")}>
							{error}
						</Alert>
					</div>
				)}
			</div>
		</section>
	);
};

export default TicketCheckIn;
