import { prisma } from "../config/prisma.js";
import { AppError } from "../utils/errors.js";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client.js";
import type { NotificationQuery } from "../types/notification.types.js";
import type { Prisma } from "@prisma/client";

// import type { NotificationPayload } from "../types/notification.types.js";

// const createNotification = async (payload: NotificationPayload) => {
// };

const fetchUserNotifications = async (userId: string, query: NotificationQuery) => {
	const where: Prisma.notificationsWhereInput = {
		user_id: userId,
	};
	if (query.unreadOnly) {
		where.is_read = false;
	}
	const [notifications, totalCount, unreadCount] = await Promise.all([
		prisma.notifications.findMany({
			where,
			skip: (query.page - 1) * query.limit,
			take: query.limit,
			orderBy: [{ created_at: "desc" }, { id: "desc" }],
		}),
		prisma.notifications.count({
			where,
		}),
		prisma.notifications.count({
			where: {
				user_id: userId,
				is_read: false,
			},
		}),
	]);
	return { notifications, totalCount, unreadCount };
};

const readUserNotifications = async (userId: string) => {
	return await prisma.notifications.updateMany({
		where: {
			user_id: userId,
			is_read: false,
		},
		data: {
			is_read: true,
			updated_at: new Date(),
			read_at: new Date(),
		},
	});
};

const readUserNotificationById = async (userId: string, notificationId: string) => {
	try {
		return await prisma.notifications.update({
			where: {
				id: notificationId,
				user_id: userId,
				is_read: false,
			},
			data: {
				is_read: true,
				updated_at: new Date(),
				read_at: new Date(),
			},
		});
	} catch (err) {
		if (err instanceof PrismaClientKnownRequestError) {
			if (err.code === "P2025") {
				throw new AppError(404, "Notification not found");
			}
		}
		console.error(`prisma error: ${err}`);
		throw err;
	}
};

export { fetchUserNotifications, readUserNotifications, readUserNotificationById };
