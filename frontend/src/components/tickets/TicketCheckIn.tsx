import { FieldError, Form, Input, Label, TextField } from "@heroui/react";
import axios from "axios";
import { LuScanLine } from "react-icons/lu";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Alert, Button } from "@/components/ui";
import { QrScannerModal } from "@/components/tickets/QrScannerModal";
import { useCheckInTicket } from "@/hooks";
import type { OrganizerTicket } from "@/types";
import { getCheckInSchema } from "@/validations/ticketValidation";

interface TicketCheckInProps {
	className?: string;
	showHeading?: boolean;
}

export const TicketCheckIn = ({ className, showHeading = true }: TicketCheckInProps) => {
	const { t } = useTranslation();
	const [searchParams, setSearchParams] = useSearchParams();
	const [code, setCode] = useState("");
	const [fieldError, setFieldError] = useState<string | null>(null);
	const [scannerError, setScannerError] = useState<string | null>(null);
	const [result, setResult] = useState<OrganizerTicket | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [scannerOpen, setScannerOpen] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const mutation = useCheckInTicket();
	useEffect(() => {
		if (!result) {
			return;
		}
		const timeout = window.setTimeout(() => setResult(null), 8000);
		return () => window.clearTimeout(timeout);
	}, [result]);
	useEffect(() => {
		const queryCode = searchParams.get("code");
		if (queryCode === null) {
			return;
		}

		const validation = getCheckInSchema(t).safeParse({ ticketCode: queryCode });
		if (validation.success) {
			// URL changes are external input; apply each arrival to the controlled field.
			// eslint-disable-next-line react-hooks/set-state-in-effect
			setCode(validation.data.ticketCode);
			setFieldError(null);
		} else {
			setCode("");
			setFieldError(validation.error.issues[0]?.message ?? t("CheckIn.invalidCode"));
		}

		const nextSearchParams = new URLSearchParams(searchParams);
		nextSearchParams.delete("code");
		setSearchParams(nextSearchParams, { replace: true });
	}, [searchParams, setSearchParams, t]);
	const handleDecode = useCallback(
		(value: string) => {
			const trimmedValue = value.trim();
			let ticketCode: string;
			if (/^tck_/i.test(trimmedValue)) {
				ticketCode = trimmedValue;
			} else {
				try {
					ticketCode = new URL(trimmedValue).searchParams.get("code") ?? "";
				} catch {
					setScannerError(null);
					return false;
				}
				if (!ticketCode) {
					setScannerError(null);
					return false;
				}
			}
			const validation = getCheckInSchema(t).safeParse({ ticketCode });
			if (!validation.success) {
				setScannerError(t("CheckIn.invalidCode"));
				return false;
			}

			setCode(validation.data.ticketCode);
			setFieldError(null);
			setScannerError(null);
			setScannerOpen(false);
			requestAnimationFrame(() => inputRef.current?.focus());
			return true;
		},
		[t],
	);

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
							onChange={(event) => {
								setFieldError(null);
								setCode(event.target.value);
							}}
							className="h-11 w-full text-md border border-default"
							spellCheck={false}
							autoCapitalize="off"
							autoCorrect="off"
							maxLength={48}
							dir="ltr"
						/>
						<FieldError>{fieldError}</FieldError>
					</TextField>

					<div className="flex flex-wrap items-center gap-2">
						<Button type="submit" isPending={mutation.isPending}>
							{mutation.isPending ? t("CheckIn.submitting") : t("CheckIn.submit")}
						</Button>
						<Button
							type="button"
							variant="secondary"
							onClick={() => {
								setScannerError(null);
								setScannerOpen(true);
							}}
						>
							<LuScanLine aria-hidden="true" />
							{t("CheckIn.scanQr")}
						</Button>
					</div>
				</Form>

				{result && (
					<div role="status" className="mt-4">
						<Alert variant="success" title={t("CheckIn.successTitle")}>
							<div>
								{t("CheckIn.successMessage", {
									name: `${result.first_name} ${result.last_name}`,
									email: result.email,
								})}
							</div>
							{result.events?.title && (
								<div className="mt-1 text-sm text-secondary">
									{t("CheckIn.successEvent", { event: result.events.title })}
								</div>
							)}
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
			{scannerOpen && (
				<QrScannerModal
					isOpen={scannerOpen}
					onClose={() => setScannerOpen(false)}
					onRetry={() => setScannerError(null)}
					onDecode={handleDecode}
					error={scannerError}
				/>
			)}
		</section>
	);
};

export default TicketCheckIn;
