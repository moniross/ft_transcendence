import { useRef, useState } from "react";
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
import { getCheckoutFormSchema, type CheckoutForm } from "@/validations/checkoutValidation";
import { MIN_PAID_PRICE_MAD } from "@/validations/eventValidation";
import { z } from "zod";

const CHECKOUT_RETRY_LIMIT = 2;
const CHECKOUT_RETRY_DELAY_MS = 600;

export type PurchasableEvent = Pick<
	Event,
	"id" | "title" | "price" | "start_date" | "event_status" | "remaining_tickets"
>;

type FieldErrors = Partial<Record<"firstName" | "lastName" | "email" | "phoneNumber", string>>;

type FieldName = "firstName" | "lastName" | "email" | "phoneNumber";

const FIELDS: ReadonlyArray<{
	name: FieldName;
	labelKey: string;
	maxLength: number;
	autoComplete: string;
	type: string;
	dir?: "ltr";
}> = [
	{
		name: "firstName",
		labelKey: "EventDetails.purchase.firstName",
		maxLength: 50,
		autoComplete: "given-name",
		type: "text",
	},
	{
		name: "lastName",
		labelKey: "EventDetails.purchase.lastName",
		maxLength: 50,
		autoComplete: "family-name",
		type: "text",
	},
	{
		name: "email",
		labelKey: "EventDetails.purchase.email",
		maxLength: 255,
		autoComplete: "email",
		type: "email",
		dir: "ltr",
	},
	{
		name: "phoneNumber",
		labelKey: "EventDetails.purchase.phone",
		maxLength: 10,
		autoComplete: "tel",
		type: "tel",
		dir: "ltr",
	},
];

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
	const submittingRef = useRef(false);
	const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
	const [apiError, setApiError] = useState<string | null>(null);
	const [ticketCode, setTicketCode] = useState<string | null>(null);
	const [now] = useState(() => Date.now());
	const unavailable = !event.event_status || event.event_status !== "published";
	const alreadyStarted = new Date(event.start_date).getTime() <= now;
	const soldOut = event.remaining_tickets === 0;
	const isFree = Number(event.price) === 0;

	const requestCheckout = async (payload: CheckoutForm) => {
		for (let attempt = 0; ; attempt += 1) {
			try {
				return await createCheckoutSession({ ...payload, eventId: event.id });
			} catch (error) {
				const status = axios.isAxiosError(error) ? error.response?.status : undefined;
				if (status !== 425 || attempt >= CHECKOUT_RETRY_LIMIT) {
					throw error;
				}
				await new Promise((resolve) =>
					setTimeout(resolve, CHECKOUT_RETRY_DELAY_MS * (attempt + 1)),
				);
			}
		}
	};

	const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (submittingRef.current) {
			return;
		}
		setApiError(null);
		setFieldErrors({});
		const validation = getCheckoutFormSchema(t).safeParse({
			firstName,
			lastName,
			email,
			phoneNumber,
		});
		if (!validation.success) {
			const errors = z.flattenError(validation.error).fieldErrors;
			setFieldErrors({
				firstName: errors.firstName?.[0],
				lastName: errors.lastName?.[0],
				email: errors.email?.[0],
				phoneNumber: errors.phoneNumber?.[0],
			});
			return;
		}
		submittingRef.current = true;
		setIsSubmitting(true);
		try {
			const payload = {
				...validation.data,
				phoneNumber: validation.data.phoneNumber || undefined,
			};
			if (isFree) {
				const ticket = await bookFreeTicket({ ...payload, eventId: event.id });
				setTicketCode(ticket.ticket_code);
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: ["event", event.id] }),
					queryClient.invalidateQueries({ queryKey: ["events"] }),
				]);
				submittingRef.current = false;
				setIsSubmitting(false);
			} else {
				window.location.assign((await requestCheckout(payload)).url);
			}
		} catch (error) {
			setApiError(getApiErrorMessage(error, "EventDetails.purchase.errorTitle"));
			submittingRef.current = false;
			setIsSubmitting(false);
		}
	};

	const values: Record<FieldName, string> = {
		firstName,
		lastName,
		email,
		phoneNumber,
	};
	const setters: Record<FieldName, (value: string) => void> = {
		firstName: setFirstName,
		lastName: setLastName,
		email: setEmail,
		phoneNumber: setPhoneNumber,
	};

	const getSubmitLabel = () => {
		if (isSubmitting) {
			return t("EventDetails.purchase.submitting");
		}
		if ((purchased || ticketCode) && !isFree) {
			return t("EventDetails.purchase.buyAnother");
		}
		if (isFree) {
			return t("EventDetails.purchase.book");
		}
		return t("EventDetails.purchase.pay", {
			price: formatPrice(event.price, language),
		});
	};

	return (
		<section className="flex flex-col gap-4 rounded-xl bg-surface p-4 sm:p-5">
			<div className="flex items-center justify-between gap-4">
				<h2 className="font-display text-lg font-semibold text-default">
					{t("EventDetails.purchase.title")}
				</h2>
				<span className="text-sm font-semibold text-secondary">
					{isFree ? t("EventDetails.free") : formatPrice(event.price, language)}
				</span>
			</div>
			{!isAuthenticated ? (
				<p className="text-sm text-secondary">
					<Link className="font-medium text-primary underline" to={ROUTES.LOGIN}>
						{t("EventDetails.purchase.loginRequired")}
					</Link>
				</p>
			) : (
				<>
					{unavailable && (
						<p className="text-sm text-secondary">
							{t("EventDetails.purchase.notAvailable")}
						</p>
					)}
					{alreadyStarted && (
						<p className="text-sm text-secondary">
							{t("EventDetails.purchase.alreadyStarted")}
						</p>
					)}
					{soldOut && (
						<p className="text-sm text-secondary">
							{t("EventDetails.purchase.soldOut")}
						</p>
					)}
					{ticketCode && (
						<div>
							<Alert
								variant="success"
								title={t("EventDetails.purchase.successTitle")}
							>
								{t("EventDetails.purchase.successBody", { code: ticketCode })}
							</Alert>
						</div>
					)}
					{apiError && (
						<Alert
							variant="danger"
							title={t("EventDetails.purchase.errorTitle")}
						>
							{t(apiError, { min: MIN_PAID_PRICE_MAD })}
						</Alert>
					)}
					<Form
						className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
						validationBehavior="aria"
						onSubmit={handleSubmit}
					>
						{FIELDS.map((field) => (
							<TextField key={field.name} isInvalid={!!fieldErrors[field.name]}>
								<Label className="text-xs font-medium text-secondary">
									{t(field.labelKey)}
									{field.name !== "phoneNumber" && " *"}
								</Label>
								<Input
									name={field.name}
									maxLength={field.maxLength}
									autoComplete={field.autoComplete}
									type={field.type}
									value={values[field.name]}
									dir={field.dir}
									onChange={(e) => setters[field.name](e.target.value)}
									className="h-10 rounded-lg border-thin border-default/60 bg-surface-raised/60 text-sm"
								/>
								<FieldError>{fieldErrors[field.name]}</FieldError>
								{field.name === "phoneNumber" && (
									<span className="text-xs text-secondary">
										{t("EventDetails.purchase.phoneHint")}
									</span>
								)}
							</TextField>
						))}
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
							className="mt-1 w-full sm:col-span-2"
						>
							{getSubmitLabel()}
						</Button>
						{!isFree && (
							<p className="text-center text-xs text-secondary sm:col-span-2">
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
