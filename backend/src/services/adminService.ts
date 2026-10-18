import { prisma } from "../config/prisma.js";
import { Prisma } from "@prisma/client";
import type { UserRole } from "../types/auth.types.js";
import type { User } from "../types/user.types.js";
import type { Event, EventStatus, EventPayload } from "../types/event.types.js";

export type AdminUserView = Omit<User, "hashed_password" | "refresh_token">;

export type AdminUserDetail = AdminUserView & {
	total_events_created: string | number;
};

export interface AdminUserQueryParams {
	page: number;
	limit: number;
	role?: UserRole;
	search?: string;
}

const adminUserSelect = {
	id: true,
	google_id: true,
	email: true,
	display_name: true,
	avatar_url: true,
	bio: true,
	user_lang: true,
	user_role: true,
	is_active: true,
	created_at: true,
	updated_at: true,
} as const;

async function adminFetchAllUsers({
	page,
	limit,
	role,
	search,
}: AdminUserQueryParams): Promise<{ users: AdminUserView[]; totalUsers: number }> {
	const where: Prisma.usersWhereInput = {};
	if (role) {
		where.user_role = role;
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
	if (!user) return null;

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

// Admin Event Management and Moderation

export interface AdminEventDetail extends Event {
	category_name: string | null;
	organizer_id: string;
	organizer_name: string;
	organizer_email: string;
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
	cover_image: true,
	event_date: true,
	event_location: true,
	event_capacity: true,
	price: true,
	is_published: true,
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
			display_name: true,
			email: true,
		},
	},
} as const;

function formatEvent(e: EventPayload): AdminEventDetail {
	return {
		id: e.id,
		title: e.title,
		event_desc: e.event_desc,
		cover_image: e.cover_image,
		event_date: e.event_date,
		event_location: e.event_location,
		event_capacity: e.event_capacity,
		price: e.price.toString(),
		is_published: e.is_published,
		event_status: e.event_status,
		rejection_reason: e.rejection_reason,
		organizer_id: e.organizer_id,
		category_id: e.category_id,
		created_at: e.created_at,
		updated_at: e.updated_at,
		category_name: e.categories?.categorie_name ?? null,
		organizer_name: e.users.display_name,
		organizer_email: e.users.email,
	};
}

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

	return {
		events: events.map(formatEvent),
		totalEvents,
	};
}

async function adminFetchEventById(id: string): Promise<AdminEventDetail | null> {
	const event = await prisma.events.findUnique({
		where: { id },
		select: adminEventSelect,
	});

	if (!event) return null;

	return formatEvent(event);
}

async function adminApproveEventById(id: string): Promise<Event | null> {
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
		});
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminRejectEventById(id: string, reason: string): Promise<Event | null> {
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
		});
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminSuspendEventById(id: string): Promise<Event | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: { in: ["approved", "published"] },
			},
			data: {
				event_status: "suspended",
				is_published: false,
			},
		});
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminRestoreEventById(id: string): Promise<Event | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: { in: ["suspended", "rejected"] },
			},
			data: {
				event_status: "approved",
				rejection_reason: null,
			},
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
			select: { id: true },
		});
		return event;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

export {
	adminFetchAllUsers,
	adminFetchUserById,
	updateUserRole,
	updateUserStatus,
	adminFetchAllEvents,
	adminFetchEventById,
	adminApproveEventById,
	adminRejectEventById,
	adminSuspendEventById,
	adminRestoreEventById,
	adminDeleteById,
};
