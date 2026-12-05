import { prisma } from "../config/prisma.js";
import { Prisma } from "@prisma/client";
import type { UserRole } from "../types/auth.types.js";
import type { User } from "../types/user.types.js";
import type { Event, EventStatus } from "../types/event.types.js";
import type {
	DashboardOverview,
	TicketStats,
	DashboardData,
	ranges,
} from "../types/adminDashboard.types.js";
import { createNotification } from "./notificationsService.js";
import { emitNotification } from "../config/socket.js";
import { removeImage } from "../utils/image.js";
import { removePdf } from "../utils/pdf.js";
import { toNotificationDTO } from "../utils/notificationUtils.js";

export type AdminUserView = Omit<User, "hashed_password" | "refresh_token">;

export type AdminUserDetail = AdminUserView & {
	total_events_created: string | number;
};

export interface AdminUserQueryParams {
	page: number;
	limit: number;
	role?: UserRole;
	status?: "active" | "inactive";
	search?: string;
}

const adminUserSelect = {
	id: true,
	google_id: true,
	email: true,
	username: true,
	display_name: true,
	avatar_path: true,
	banner_path: true,
	bio: true,
	location: true,
	user_lang: true,
	user_theme: true,
	user_role: true,
	is_active: true,
	created_at: true,
	updated_at: true,
} as const;

async function adminFetchAllUsers({
	page,
	limit,
	role,
	status,
	search,
}: AdminUserQueryParams): Promise<{ users: AdminUserView[]; totalUsers: number }> {
	const where: Prisma.usersWhereInput = {};
	if (role) {
		where.user_role = role;
	}
	if (status) {
		where.is_active = status === "active";
	}
	if (search) {
		where.display_name = {
			contains: search,
			mode: "insensitive",
		};
	}
	const users = await prisma.users.findMany({
		where,
		skip: (page - 1) * limit,
		take: limit,
		orderBy: { created_at: "desc" },
		select: adminUserSelect,
	});
	const totalUsers = await prisma.users.count({ where });
	return { users, totalUsers };
}

async function adminFetchUserById(id: string): Promise<AdminUserDetail | null> {
	const user = await prisma.users.findUnique({
		where: { id },
		select: {
			...adminUserSelect,
			_count: {
				select: {
					events: true,
				},
			},
		},
	});
	if (!user) {
		return null;
	}

	const { _count, ...rest } = user;

	return {
		...rest,
		total_events_created: _count.events,
	};
}

async function updateUserRole(id: string, role: UserRole): Promise<AdminUserView | null> {
	try {
		const user = await prisma.users.update({
			where: { id },
			data: {
				user_role: role,
			},
			select: adminUserSelect,
		});
		return user;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function updateUserStatus(id: string, status: boolean): Promise<AdminUserView | null> {
	let user;
	try {
		user = await prisma.users.update({
			where: { id },
			data: {
				is_active: status,
				...(status === false && { refresh_token: null }),
			},
			select: adminUserSelect,
		});
		return user;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminDeleteUserById(id: string): Promise<{ id: string } | null> {
	const existingUser = await prisma.users.findUnique({
		where: { id },
		select: {
			id: true,
			avatar_path: true,
			banner_path: true,
			events: { select: { cover_path: true } },
			organizer_applications: { select: { document_path: true } },
			tickets: {
				where: { status: { not: "cancelled" } },
				select: { event_id: true },
			},
		},
	});
	if (!existingUser) {
		return null;
	}
	try {
		const user = await prisma.users.delete({
			where: { id },
			select: { id: true },
		});

		for (const ticket of existingUser.tickets) {
			const event = await prisma.events.findUnique({
				where: { id: ticket.event_id },
				select: { event_capacity: true },
			});

			if (event && event.event_capacity !== null) {
				const bookedCount = await prisma.tickets.count({
					where: { event_id: ticket.event_id, status: { not: "cancelled" } },
				});
				const remaining = event.event_capacity - bookedCount;
				await prisma.events.update({
					where: { id: ticket.event_id },
					data: { remaining_tickets: remaining >= 0 ? remaining : 0 },
				});
			}
		}

		await removeImage(existingUser.avatar_path, "avatar");
		await removeImage(existingUser.banner_path, "banner");
		for (const event of existingUser.events) {
			await removeImage(event.cover_path, "cover");
		}
		for (const application of existingUser.organizer_applications) {
			await removePdf(application.document_path);
		}
		return user;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

// Admin Event Management and Moderation

export interface AdminEventDetail extends Event {
	categories?: {
		categorie_name: string;
	} | null;
	users: {
		id: string;
		display_name: string;
		avatar_path: string | null;
		email: string;
	};
}

export interface AdminEventQueryParams {
	page: number;
	limit: number;
	status?: EventStatus;
	search?: string;
}

const adminEventSelect = {
	id: true,
	title: true,
	event_desc: true,
	cover_path: true,
	start_date: true,
	end_date: true,
	event_location: true,
	event_capacity: true,
	remaining_tickets: true,
	price: true,
	event_status: true,
	rejection_reason: true,
	organizer_id: true,
	category_id: true,
	created_at: true,
	updated_at: true,
	categories: {
		select: {
			categorie_name: true,
		},
	},
	users: {
		select: {
			id: true,
			display_name: true,
			avatar_path: true,
			email: true,
		},
	},
} as const;

async function adminFetchAllEvents({
	page,
	limit,
	status,
	search,
}: AdminEventQueryParams): Promise<{ events: AdminEventDetail[]; totalEvents: number }> {
	const where: Prisma.eventsWhereInput = {
		...(status && { event_status: status }),
		...(search && {
			title: {
				contains: search,
				mode: "insensitive",
			},
		}),
	};

	const [events, totalEvents] = await prisma.$transaction([
		prisma.events.findMany({
			where,
			skip: (page - 1) * limit,
			take: limit,
			orderBy: { created_at: "desc" },
			select: adminEventSelect,
		}),
		prisma.events.count({ where }),
	]);
	const eventsPriceStr = events.map((e) => ({
		...e,
		price: e.price.toString(),
	}));

	return {
		events: eventsPriceStr,
		totalEvents,
	};
}

async function adminFetchEventById(id: string): Promise<AdminEventDetail | null> {
	const event = await prisma.events.findUnique({
		where: { id },
		select: adminEventSelect,
	});

	if (!event) {
		return null;
	}

	return {
		...event,
		price: event.price.toString(),
	};
}

async function adminApproveEventById(id: string): Promise<AdminEventDetail | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: "pending",
			},
			data: {
				event_status: "approved",
				rejection_reason: null,
			},
			select: adminEventSelect,
		});
		const notification = await createNotification(
			event.organizer_id,
			prisma,
			"announcement",
			{
				action: "event_approved",
			},
			event.id,
		);
		if (notification) {
			emitNotification(event.organizer_id, toNotificationDTO(notification));
		}
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminRejectEventById(id: string, reason: string): Promise<AdminEventDetail | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: "pending",
			},
			data: {
				event_status: "rejected",
				rejection_reason: reason,
			},
			select: adminEventSelect,
		});
		const notification = await createNotification(
			event.organizer_id,
			prisma,
			"announcement",
			{
				action: "event_rejected",
				rejectionReason: reason,
			},
			event.id,
		);
		if (notification) {
			emitNotification(event.organizer_id, toNotificationDTO(notification));
		}
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminSuspendEventById(id: string): Promise<AdminEventDetail | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: { in: ["approved", "published"] },
			},
			data: {
				event_status: "suspended",
			},
			select: adminEventSelect,
		});
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminRestoreEventById(id: string): Promise<AdminEventDetail | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: "suspended",
			},
			data: {
				event_status: "approved",
				rejection_reason: null,
			},
			select: adminEventSelect,
		});
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminDeleteById(id: string): Promise<{ id: string } | null> {
	try {
		const event = await prisma.events.delete({
			where: { id },
			select: { id: true, cover_path: true },
		});
		await removeImage(event.cover_path, "cover");
		return { id: event.id };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function getTicketStats(): Promise<TicketStats> {
	const [
		availability,
		unlimitedEvents,
		totalValidReservations,
		checkedInTickets,
		cancelledTickets,
	] = await Promise.all([
		prisma.events.aggregate({
			where: {
				event_status: "published",
				end_date: {
					gt: new Date(),
				},
				event_capacity: { not: null },
			},
			_sum: {
				remaining_tickets: true,
			},
		}),
		prisma.events.count({
			where: {
				event_status: "published",
				end_date: {
					gt: new Date(),
				},
				event_capacity: null,
			},
		}),
		prisma.tickets.count({ where: { status: { in: ["active", "used"] } } }),
		prisma.tickets.count({ where: { status: "used" } }),
		prisma.tickets.count({ where: { status: "cancelled" } }),
	]);

	return {
		totalValidReservations,
		availableTickets: availability._sum.remaining_tickets ?? 0,
		unlimitedEvents,
		checkedInTickets,
		cancelledTickets,
	};
}

async function fetchOverview(): Promise<DashboardOverview> {
	const [totalUsers, totalEvents, pendingEvents, tickets] = await Promise.all([
		prisma.users.count(),
		prisma.events.count(),
		prisma.events.count({
			where: {
				event_status: "pending",
			},
		}),
		getTicketStats(),
	]);

	return {
		totalUsers,
		totalEvents,
		pendingEvents,
		tickets,
	};
}

async function fetchActivity(
	range: ranges,
): Promise<NonNullable<DashboardData["platformActivity"]>> {
	const now = new Date();
	const startDate = new Date(now);

	const rangeDays = {
		"7d": 7,
		"30d": 30,
		"90d": 90,
	} as const;

	const days = rangeDays[range];

	startDate.setUTCHours(0, 0, 0, 0);
	startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

	const rows = await prisma.$queryRaw<{ date: string; count: number }[]>`
        SELECT
            (created_at AT TIME ZONE 'UTC')::date::text AS "date",
            COUNT(*)::int AS "count"
        FROM tickets
        WHERE created_at >= ${startDate}
          AND created_at <= ${now}
        GROUP BY 1
        ORDER BY 1
    `;

	const countsByDate = new Map(rows.map((row) => [row.date, row.count]));

	const daily: { date: string; count: number }[] = [];

	for (let i = 0; i < days; i++) {
		const day = new Date(startDate);

		day.setUTCDate(day.getUTCDate() + i);

		const date = day.toISOString().slice(0, 10);

		const count = countsByDate.get(date) ?? 0;

		daily.push({
			date,
			count,
		});
	}

	return { range, daily };
}

async function fetchEvents(): Promise<NonNullable<DashboardData["recentEvents"]>> {
	const recentEvents = await prisma.events.findMany({
		orderBy: {
			created_at: "desc",
		},
		select: {
			id: true,
			title: true,
			event_status: true,
			start_date: true,
			cover_path: true,
			_count: {
				select: {
					tickets: true,
				},
			},
		},
		take: 3,
	});

	const FormattedEvents: NonNullable<DashboardData["recentEvents"]> = [];

	for (const event of recentEvents) {
		const FormattedEvent = {
			id: event.id,
			title: event.title,
			status: event.event_status,
			startDate: event.start_date.toISOString(),
			coverPath: event.cover_path,
			ticketCount: event._count.tickets,
		};

		FormattedEvents.push(FormattedEvent);
	}

	return FormattedEvents;
}

const adminApplicationSelect = {
	id: true,
	user_id: true,
	reason: true,
	document_path: true,
	status: true,
	submitted_at: true,
	updated_at: true,
	users: {
		select: {
			id: true,
			display_name: true,
			email: true,
			avatar_path: true,
			user_role: true,
		},
	},
} as const;

async function adminFetchOrganizerApplications() {
	return prisma.organizer_applications.findMany({
		orderBy: { submitted_at: "desc" },
		select: adminApplicationSelect,
	});
}

async function adminApproveOrganizerApplication(id: string) {
	try {
		return await prisma.$transaction(async (tx) => {
			const updated = await tx.organizer_applications.update({
				where: { id, status: "pending" },
				data: { status: "approved" },
				select: adminApplicationSelect,
			});

			if (updated.users.user_role === "USER") {
				await tx.users.update({
					where: { id: updated.user_id },
					data: { user_role: "ORGANIZER" },
				});
				updated.users.user_role = "ORGANIZER";
			}

			return updated;
		});
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			const existing = await prisma.organizer_applications.findUnique({
				where: { id },
				select: { id: true },
			});
			return existing ? ("NOT_PENDING" as const) : null;
		}
		throw err;
	}
}

async function adminRejectOrganizerApplication(id: string) {
	try {
		return await prisma.organizer_applications.update({
			where: { id, status: "pending" },
			data: { status: "rejected" },
			select: adminApplicationSelect,
		});
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			const existing = await prisma.organizer_applications.findUnique({
				where: { id },
				select: { id: true },
			});
			return existing ? ("NOT_PENDING" as const) : null;
		}
		throw err;
	}
}

export {
	adminFetchAllUsers,
	adminFetchUserById,
	updateUserRole,
	updateUserStatus,
	adminDeleteUserById,
	adminFetchAllEvents,
	adminFetchEventById,
	adminApproveEventById,
	adminRejectEventById,
	adminSuspendEventById,
	adminRestoreEventById,
	adminDeleteById,
	fetchOverview,
	fetchActivity,
	fetchEvents,
	adminFetchOrganizerApplications,
	adminApproveOrganizerApplication,
	adminRejectOrganizerApplication,
};
