import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useParams, useSearchParams } from "react-router-dom";

import { Alert, Avatar, Chip } from "@/components/ui";
import { PurchaseForm } from "@/components/events/PurchaseForm";
import { ROUTES } from "@/constants";
import { useEventDetails, useLanguage } from "@/hooks";
import { useAuth } from "@/hooks";
import { fetchCheckoutTicket } from "@/services/checkoutService";
import type { PurchasedTicket } from "@/types";
import { getApiErrorMessage } from "@/utils/apiError";
import { formatDate } from "@/utils/formatDate";
import formatPrice from "@/utils/formatPrice";

export const EventDetails = () => {
	const { t } = useTranslation();
	const { id } = useParams();
	const { event, loading, error } = useEventDetails(id);
	const { language } = useLanguage();
	const { user, isAuthenticated } = useAuth();
	const [searchParams, setSearchParams] = useSearchParams();
	const [checkoutResult, setCheckoutResult] = useState<{
		ticket?: PurchasedTicket;
		error?: string;
		pending?: boolean;
	} | null>(null);
	const handledSession = useRef<string | null>(null);
	const checkout = searchParams.get("checkout");
	const sessionId = searchParams.get("session_id");

	useEffect(() => {
		if (
			checkout !== "success" ||
			!sessionId ||
			!isAuthenticated ||
			handledSession.current === sessionId
		) {
			return;
		}
		handledSession.current = sessionId;
		void fetchCheckoutTicket(sessionId)
			.then((ticket) => {
				setCheckoutResult({ ticket });
				setSearchParams({}, { replace: true });
			})
			.catch((err: unknown) => {
				const status = axios.isAxiosError(err) ? err.response?.status : undefined;
				if (status === 402) {
					setCheckoutResult({ pending: true });
				} else {
					const message =
						status === 403
							? t("EventDetails.purchase.notYourCheckout")
							: status === 404
								? t("EventDetails.purchase.checkoutNotFound")
								: status === 409
									? t("EventDetails.purchase.paymentMismatch")
									: status === 502
										? t("EventDetails.purchase.paymentUnavailable")
										: getApiErrorMessage(
												err,
												t("EventDetails.purchase.errorTitle"),
											);
					setCheckoutResult({
						error: message,
					});
				}
			});
	}, [checkout, sessionId, isAuthenticated, setSearchParams, t]);

	if (loading) {
		return (
			<section className="px-4 py-16 text-center">
				<Alert variant="primary">{t("EventDetails.loading")}</Alert>
			</section>
		);
	}

	if (error || !event) {
		return (
			<section className="flex flex-1 items-center justify-center bg-surface px-4 py-16">
				<div className="w-full max-w-md">
					<Alert variant="danger" title={t("EventDetails.errorTitle")}>
						{error ?? t("EventDetails.notFound")}
					</Alert>
				</div>
			</section>
		);
	}

	const startDate = formatDate(event.start_date, language);
	const endDate = formatDate(event.end_date, language);

	return (
		<section className="flex flex-1 bg-surface px-4 py-10 md:px-8 md:py-16 lg:py-24">
			<div className="mx-auto w-full max-w-7xl">
				{checkout === "cancelled" && (
					<Alert variant="primary" title={t("EventDetails.purchase.cancelledTitle")}>
						{t("EventDetails.purchase.cancelledBody")}
					</Alert>
				)}
				{checkoutResult?.ticket && (
					<div role="status" aria-live="polite">
						<Alert
							className="mt-4"
							variant="success"
							title={t("EventDetails.purchase.successTitle")}
						>
							{t("EventDetails.purchase.successBody", {
								code: checkoutResult.ticket.ticket_code,
							})}{" "}
							<Link className="ms-2 underline" to={ROUTES.MY_TICKETS}>
								{t("EventDetails.purchase.viewTickets")}
							</Link>
						</Alert>
					</div>
				)}
				{checkoutResult?.pending && (
					<div role="status" aria-live="polite">
						<Alert
							className="mt-4"
							variant="primary"
							title={t("EventDetails.purchase.pendingTitle")}
						>
							{t("EventDetails.purchase.pendingBody")}
						</Alert>
					</div>
				)}
				{checkoutResult?.error && (
					<div role="status" aria-live="polite">
						<Alert
							className="mt-4"
							variant="danger"
							title={t("EventDetails.purchase.errorTitle")}
						>
							{checkoutResult.error}
						</Alert>
					</div>
				)}
				{checkout === "success" && sessionId && !isAuthenticated && (
					<div role="status" aria-live="polite">
						<Alert variant="secondary">
							{t("EventDetails.purchase.loginToSeeTicket")}{" "}
							<Link className="underline" to={ROUTES.LOGIN}>
								{t("EventDetails.purchase.loginRequired")}
							</Link>
						</Alert>
					</div>
				)}
				{event.cover_image && (
					<div className="overflow-hidden rounded-lg">
						<img
							src={event.cover_image}
							alt={event.title}
							className="h-64 w-full object-cover sm:h-80 lg:h-96"
						/>
					</div>
				)}

				<div className="mt-12 grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-3 lg:grid-rows-2">
					<div className="lg:col-span-2">
						<div className="flex items-center gap-3">
							<Chip variant="secondary">
								{event.categories?.categorie_name ??
									t("EventDetails.uncategorized")}
							</Chip>
						</div>

						<h1 className="mt-3 text-3xl font-bold text-primary sm:text-4xl">
							{event.title}
						</h1>

						<p className="mt-6 leading-7 text-secondary">
							{event.event_desc ?? t("EventDetails.noDescription")}
						</p>

						<Alert variant="primary" className="mt-6">
							{t("EventDetails.arrivalNotice")}
						</Alert>
					</div>

					<div className="grid justify-items-center items-center gap-6 rounded-lg border-thin border-default bg-surface-raised p-3 sm:grid-cols-3 lg:col-span-2">
						<div>
							<p className="mt-2 font-medium text-primary">
								{`${startDate.day} ${startDate.month} ${startDate.year}, ${startDate.hour}:${startDate.minute}`}
								{" - "}
								{`${endDate.day} ${endDate.month} ${endDate.year}, ${endDate.hour}:${endDate.minute}`}
							</p>
						</div>

						<div>
							<p className="text-sm text-secondary">{t("EventDetails.location")}</p>
							<p className="mt-2 font-medium text-primary">
								{event.event_location ?? t("EventDetails.locationNotProvided")}
							</p>
						</div>

						<div>
							<p className="text-sm text-secondary">{t("EventDetails.price")}</p>
							<p className="mt-2 font-medium text-primary">
								{Number(event.price) === 0 ? (
									<Chip color="success" variant="secondary" size="sm">
										{t("EventDetails.free")}
									</Chip>
								) : (
									formatPrice(event.price, language)
								)}
							</p>
						</div>
					</div>

					<div className="flex gap-2 h-full flex-col items-center justify-center rounded-lg border-thin border-default bg-surface-raised p-8 text-center lg:col-start-3 lg:row-start-1 lg:row-span-2">
						<p className="text-xs font-semibold uppercase tracking-widest text-secondary">
							{t("EventDetails.organizer")}
						</p>

						<Avatar
							name={event.users.display_name}
							src={event.users.avatar_url ?? undefined}
							size="xl"
							variant="secondary"
						/>

						<p className="mt-5 text-lg font-semibold text-primary">
							{event.users.display_name}
						</p>

						<p className="mt-1 w-full truncate text-sm text-secondary">
							{event.users.email}
						</p>

						<div className="my-6 border-t-thin border-default w-full" />

						<a
							href={`mailto:${event.users.email}`}
							className="w-full rounded-lg border-thin border-default px-4 py-2.5 text-center text-sm font-medium text-primary transition hover:opacity-70"
						>
							{t("EventDetails.contactOrganizer")}
						</a>
					</div>
				</div>
				{user?.user_role === "USER" && (
					<div className="mt-12 max-w-2xl">
						<PurchaseForm
							key={user.id}
							event={event}
							purchased={Boolean(checkoutResult?.ticket)}
						/>
					</div>
				)}
			</div>
		</section>
	);
};
export default EventDetails;
