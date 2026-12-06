import type { NotificationDTO, NotificationPayload, NotificationsPage } from "@/types";
import type { NotificationsData } from "@/utils/notificationCache";
import { NotificationPayloadSchema } from "@/validations/notificationValidation";

let counter = 0;

export const makeNotification = (overrides: Partial<NotificationDTO> = {}): NotificationDTO => {
	counter += 1;
	return {
		id: `n-${counter}`,
		user_id: "user-1",
		event_id: null,
		type: "announcement",
		payload: { action: "application_approved" },
		is_read: false,
		read_at: null,
		created_at: "2030-01-01T00:00:00.000Z",
		updated_at: null,
		event: null,
		...overrides,
	};
};

export const makePage = (
	notifications: NotificationDTO[],
	unreadCount = notifications.filter((n) => !n.is_read).length,
): NotificationsPage => ({
	notifications,
	unreadCount,
	pagination: { limit: 20, hasMore: false, nextCursor: null },
});

export const makeData = (...pages: NotificationsPage[]): NotificationsData => ({
	pages,
	pageParams: pages.map((_, i) => (i === 0 ? undefined : `cursor-${i}`)),
});

/** Every action the frontend payload schema accepts. */
export const schemaActions = (): string[] =>
	NotificationPayloadSchema.options.map((option) => option.shape.action.value);

/** A representative payload for an action; unknown actions get a bare payload. */
export const samplePayload = (action: string, eventTitle?: string): NotificationPayload => {
	const extras: Record<string, Record<string, unknown>> = {
		event_rejected: { rejectionReason: "Missing venue details" },
		role_changed: { role: "ORGANIZER" },
	};
	return {
		action,
		ticketId: "00000000-0000-4000-8000-000000000001",
		...(eventTitle !== undefined && { eventTitle }),
		...extras[action],
	} as unknown as NotificationPayload;
};
