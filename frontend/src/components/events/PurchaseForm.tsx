import { useState } from "react";
import { FieldError, Form, Input, Label, TextField } from "@heroui/react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Alert, Button } from "@/components/ui";
import { ROUTES } from "@/constants";
import { useAuth, useLanguage } from "@/hooks";
import type { Event } from "@/types";
import { getApiErrorMessage } from "@/utils/apiError";
import formatPrice from "@/utils/formatPrice";
import { bookFreeTicket, createCheckoutSession } from "@/services/checkoutService";
import { checkoutFormSchema } from "@/validations/checkoutValidation";
import type { CheckoutForm } from "@/validations/checkoutValidation";
import { z } from "zod";

export type PurchasableEvent = Pick<
	Event,
	"id" | "title" | "price" | "start_date" | "event_status" | "remaining_tickets"
>;

type FieldErrors = Partial<Record<"firstName" | "lastName" | "email" | "phoneNumber", string>>;

export const PurchaseForm = ({
	event,
	purchased = false,
}: {
	event: PurchasableEvent;
	purchased?: boolean;
}) => {
	const { t } = useTranslation();
	const { user, isAuthenticated } = useAuth();
	const { language } = useLanguage();
	const queryClient = useQueryClient();
	const [firstName, setFirstName] = useState(
		() => user?.display_name.trim().split(/\s+/)[0] ?? "",
	);
	const [lastName, setLastName] = useState(
		() => user?.display_name.trim().split(/\s+/).slice(1).join(" ") ?? "",
	);
	const [email, setEmail] = useState(() => user?.email ?? "");
	const [phoneNumber, setPhoneNumber] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	const [apiError, setApiError] = useState<string | null>(null);
	const [ticketCode, setTicketCode] = useState<string | null>(null);
	const [now] = useState(() => Date.now());
	const unavailable = !event.event_status || event.event_status !== "published";
	const alreadyStarted = new Date(event.start_date).getTime() <= now;
	const soldOut = event.remaining_tickets === 0;

	const requestCheckout = async (payload: CheckoutForm) => {
		for (let attempt = 0; ; attempt += 1) {
			try {
				return await createCheckoutSession({ ...payload, eventId: event.id });
			} catch (error) {
				const status = axios.isAxiosError(error) ? error.response?.status : undefined;
				if (status !== 425 || attempt >= 2) {
					throw error;
				}
				// The ticket is written before its Stripe session so the id can be
				// the idempotency key. Wait for that gap to close, then resume.
				await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
			}
		}
	};

	const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault();
		setApiError(null);
		setFieldErrors({});
		const errors: FieldErrors = {};
		if (!firstName.trim()) {
			errors.firstName = t("EventDetails.purchase.required");
		}
		if (!lastName.trim()) {
			errors.lastName = t("EventDetails.purchase.required");
		}
		if (!z.email().safeParse(email.trim()).success) {
			errors.email = t("EventDetails.purchase.invalidEmail");
		}
		if (phoneNumber && !/^(06|07)\d{8}$/.test(phoneNumber.trim())) {
			errors.phoneNumber = t("EventDetails.purchase.invalidPhone");
		}
		if (Object.keys(errors).length > 0) {
			setFieldErrors(errors);
			return;
		}
		const validation = checkoutFormSchema.safeParse({
			firstName,
			lastName,
			email,
			phoneNumber,
		});
		if (!validation.success) {
			return;
		}
		setIsSubmitting(true);
		try {
			const payload = {
				...validation.data,
				phoneNumber: validation.data.phoneNumber || undefined,
			};
			if (Number(event.price) === 0) {
				const ticket = await bookFreeTicket({ ...payload, eventId: event.id });
				setTicketCode(ticket.ticket_code);
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["event", event.id] }),
					queryClient.invalidateQueries({ queryKey: ["events"] }),
				]);
			} else {
				window.location.assign((await requestCheckout(payload)).url);
			}
		} catch (error) {
			const status = axios.isAxiosError(error) ? error.response?.status : undefined;
			setApiError(
				status === 409
					? t("EventDetails.purchase.checkoutInProgress")
					: status === 400
						? t("EventDetails.purchase.notAvailable")
						: status === 502
							? t("EventDetails.purchase.paymentUnavailable")
							: getApiErrorMessage(error, t("EventDetails.purchase.errorTitle")),
			);
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<section className="rounded-lg border-thin border-default bg-surface-raised p-6">
			<div className="flex items-center justify-between gap-4">
				<h2 className="text-xl font-semibold text-primary">
					{t("EventDetails.purchase.title")}
				</h2>
				<span className="font-semibold text-primary">
					{formatPrice(event.price, language)}
				</span>
			</div>
			{!isAuthenticated ? (
				<p className="mt-5 text-secondary">
					<Link className="text-primary underline" to={ROUTES.LOGIN}>
						{t("EventDetails.purchase.loginRequired")}
					</Link>
				</p>
			) : (
				<>
					{unavailable && (
						<p className="mt-4 text-sm text-secondary">
							{t("EventDetails.purchase.notAvailable")}
						</p>
					)}
					{alreadyStarted && (
						<p className="mt-4 text-sm text-secondary">
							{t("EventDetails.purchase.alreadyStarted")}
						</p>
					)}
					{soldOut && (
						<p className="mt-4 text-sm text-secondary">
							{t("EventDetails.purchase.soldOut")}
						</p>
					)}
					{ticketCode && (
						<div role="status" aria-live="polite">
							<Alert
								className="mt-4"
								variant="success"
								title={t("EventDetails.purchase.successTitle")}
							>
								{t("EventDetails.purchase.successBody", { code: ticketCode })}
							</Alert>
						</div>
					)}
					{apiError && (
						<Alert
							className="mt-4"
							variant="danger"
							title={t("EventDetails.purchase.errorTitle")}
						>
							{apiError}
						</Alert>
					)}
					<Form
						className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
						validationBehavior="aria"
						onSubmit={handleSubmit}
					>
						{(["firstName", "lastName", "email", "phoneNumber"] as const).map(
							(field) => {
								const label =
									field === "firstName"
										? "firstName"
										: field === "lastName"
											? "lastName"
											: field === "phoneNumber"
												? "phone"
												: "email";
								const value =
									field === "firstName"
										? firstName
										: field === "lastName"
											? lastName
											: field === "email"
												? email
												: phoneNumber;
								const change =
									field === "firstName"
										? setFirstName
										: field === "lastName"
											? setLastName
											: field === "email"
												? setEmail
												: setPhoneNumber;
								return (
									<TextField key={field} isInvalid={!!fieldErrors[field]}>
										<Label className="text-sm font-medium text-primary">
											{t(`EventDetails.purchase.${label}`)}
											{field !== "phoneNumber" && " *"}
										</Label>
										<Input
											name={field}
											autoComplete={
												field === "firstName"
													? "given-name"
													: field === "lastName"
														? "family-name"
														: field === "phoneNumber"
															? "tel"
															: "email"
											}
											type={
												field === "email"
													? "email"
													: field === "phoneNumber"
														? "tel"
														: "text"
											}
											value={value}
											onChange={(e) => change(e.target.value)}
											className="h-11 border border-default"
										/>
										<FieldError>{fieldErrors[field]}</FieldError>
										{field === "phoneNumber" && (
											<span className="text-xs text-secondary">
												{t("EventDetails.purchase.phoneHint")}
											</span>
										)}
									</TextField>
								);
							},
						)}
						<Button
							type="submit"
							size="lg"
							isPending={isSubmitting}
							isDisabled={
								unavailable ||
								alreadyStarted ||
								soldOut ||
								isSubmitting ||
								!!ticketCode
							}
							className="sm:col-span-2"
						>
							{isSubmitting
								? t("EventDetails.purchase.submitting")
								: (purchased || ticketCode) && Number(event.price) !== 0
									? t("EventDetails.purchase.buyAnother")
									: Number(event.price) === 0
										? t("EventDetails.purchase.book")
										: t("EventDetails.purchase.pay", {
												price: formatPrice(event.price, language),
											})}
						</Button>
						{Number(event.price) !== 0 && (
							<p className="text-xs text-secondary sm:col-span-2">
								{t("EventDetails.purchase.nonRefundable")}
							</p>
						)}
					</Form>
				</>
			)}
		</section>
	);
};

export default PurchaseForm;
