import { useTranslation } from "react-i18next";
import { LuCalendarCheck, LuTicket } from "react-icons/lu";

import { useLanguage } from "@/hooks";
import type { NotificationDTO } from "@/types";
import { formatDate } from "@/utils/formatDate";
import { getNotificationText } from "@/utils/notificationText";

interface NotificationItemProps {
	notification: NotificationDTO;
	onRead: (id: string) => void;
}

const ticketActions = ["ticket_booked", "ticket_cancelled", "ticket_used"];

export const NotificationItem = ({ notification, onRead }: NotificationItemProps) => {
	const { t } = useTranslation();
	const { language } = useLanguage();
	const isUnread = !notification.is_read;
	const Icon = ticketActions.includes(notification.payload?.action ?? "")
		? LuTicket
		: LuCalendarCheck;
	const timestamp = notification.created_at
		? formatDate(notification.created_at, language)
		: null;
	const message = getNotificationText(notification, t);
	const content = (
		<>
			<span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-raised text-secondary">
				<Icon size={17} />
			</span>
			<span className="min-w-0 flex-1">
				<span className="block text-sm">{message}</span>
				{timestamp && (
					<time
						dateTime={notification.created_at ?? undefined}
						className="mt-1 block text-xs text-tertiary"
					>
						{timestamp.day} {timestamp.month}, {timestamp.hour}:{timestamp.minute}
					</time>
				)}
			</span>
			{isUnread && <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" />}
		</>
	);
	const className = `flex w-full items-start gap-3 rounded-md p-3 text-start transition-colors hover:bg-surface-hovered ${isUnread ? "bg-primary-secondary font-semibold text-default" : "text-secondary"}`;

	return (
		<li>
			{isUnread ? (
				<button
					type="button"
					aria-label={`${message}${timestamp ? `, ${timestamp.day} ${timestamp.month}, ${timestamp.hour}:${timestamp.minute}` : ""}, ${t("Notifications.unread")}`}
					className={className}
					onClick={() => onRead(notification.id)}
				>
					{content}
				</button>
			) : (
				<div className={className}>{content}</div>
			)}
		</li>
	);
};
