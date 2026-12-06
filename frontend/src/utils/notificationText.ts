import type { TFunction } from "i18next";

import type { NotificationDTO } from "@/types";

export const getNotificationText = (notification: NotificationDTO, t: TFunction): string => {
	const title =
		notification.payload && "eventTitle" in notification.payload
			? notification.payload.eventTitle
			: notification.event?.title;
	const action = notification.payload?.action;

	switch (action) {
		case "ticket_booked":
			return t(`Notifications.actions.${title ? "ticketBooked" : "ticketBookedNoEvent"}`, {
				event: title,
			});
		case "ticket_sold":
			return t(`Notifications.actions.${title ? "ticketSold" : "ticketSoldNoEvent"}`, {
				event: title,
			});
		case "ticket_cancelled":
			return t(
				`Notifications.actions.${title ? "ticketCancelled" : "ticketCancelledNoEvent"}`,
				{ event: title },
			);
		case "ticket_cancelled_by_attendee":
			return t(
				`Notifications.actions.${title ? "ticketCancelledByAttendee" : "ticketCancelledByAttendeeNoEvent"}`,
				{ event: title },
			);
		case "ticket_used":
			return t(`Notifications.actions.${title ? "ticketUsed" : "ticketUsedNoEvent"}`, {
				event: title,
			});
		case "checkout_expired":
			return t("Notifications.actions.checkoutExpired");
		case "payment_needs_refund":
			return t("Notifications.actions.paymentNeedsRefund");
		case "account_deactivated":
			return t("Notifications.actions.accountDeactivated");
		case "account_reactivated":
			return t("Notifications.actions.accountReactivated");
		case "event_created":
			return t(`Notifications.actions.${title ? "eventCreated" : "eventCreatedNoEvent"}`, {
				event: title,
			});
		case "event_published":
			return t(
				`Notifications.actions.${title ? "eventPublished" : "eventPublishedNoEvent"}`,
				{
					event: title,
				},
			);
		case "event_approved":
			return t(`Notifications.actions.${title ? "eventApproved" : "eventApprovedNoEvent"}`, {
				event: title,
			});
		case "event_rejected": {
			const reason = notification.payload?.rejectionReason;
			const key = title
				? reason
					? "eventRejectedReason"
					: "eventRejected"
				: reason
					? "eventRejectedReasonNoEvent"
					: "eventRejectedNoEvent";
			return t(`Notifications.actions.${key}`, { event: title, reason });
		}
		case "event_submitted":
			return t(
				`Notifications.actions.${title ? "eventSubmitted" : "eventSubmittedNoEvent"}`,
				{ event: title },
			);
		case "event_awaiting":
			return t(`Notifications.actions.${title ? "eventAwaiting" : "eventAwaitingNoEvent"}`, {
				event: title,
			});
		case "event_reminder":
			return t(`Notifications.actions.${title ? "eventReminder" : "eventReminderNoEvent"}`, {
				event: title,
			});
		case "event_suspended":
			return t("Notifications.actions.eventSuspended", { event: title });
		case "event_restored":
			return t("Notifications.actions.eventRestored", { event: title });
		case "event_deleted":
			return t("Notifications.actions.eventDeleted", { event: title });
		case "event_updated":
			return t("Notifications.actions.eventUpdated", { event: title });
		case "event_unpublished":
			return t("Notifications.actions.eventUnpublished", { event: title });
		case "event_completed":
			return t("Notifications.actions.eventCompleted", { event: title });
		case "application_submitted":
			return t("Notifications.actions.applicationSubmitted");
		case "application_approved":
			return t("Notifications.actions.applicationApproved");
		case "application_rejected":
			return t("Notifications.actions.applicationRejected");
		case "role_changed":
			return t("Notifications.actions.roleChanged", {
				role: t(`Notifications.roles.${notification.payload.role.toLowerCase()}`, {
					defaultValue: notification.payload.role,
				}),
			});
		default:
			return t("Notifications.generic");
	}
};
