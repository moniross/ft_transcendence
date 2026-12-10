import { prisma } from "../config/prisma.js";
import { Prisma, ticket_status } from "@prisma/client";
import type { UserRole } from "../types/auth.types.js";
import type { User } from "../types/user.types.js";
import type { Event, EventStatus } from "../types/event.types.js";
import type {
	DashboardOverview,
	TicketStats,
	DashboardData,
	ranges,
} from "../types/adminDashboard.types.js";
import {
	findActiveHolders,
	holderRecipients,
	notifyEventChange,
	notifyUser,
} from "./notificationsService.js";
import { deleteEventRecord, removeCoverIfUnused } from "./eventService.js";
import {
	disconnectUser,
	emitAdminRefresh,
	emitEventInventory,
	syncAdminRoom,
} from "../config/socket.js";
import { removeImage } from "../utils/image.js";
import { removePdf } from "../utils/pdf.js";
import { resolveOptionalPagination } from "../utils/pagination.js";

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
	display_name: true,
	avatar_path: true,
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
	const [users, totalUsers] = await prisma.$transaction([
		prisma.users.findMany({
			where,
			skip: (page - 1) * limit,
			take: limit,
			orderBy: [{ created_at: "desc" }, { id: "asc" }],
			select: adminUserSelect,
		}),
		prisma.users.count({ where }),
	]);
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

async function updateUserRole(
	id: string,
	role: UserRole,
): Promise<AdminUserView | "ADMIN_PROTECTED" | null> {
	try {
		const current = await prisma.users.findUnique({
			where: { id },
			select: { user_role: true },
		});
		if (!current) {
			return null;
		}
		if (current.user_role === "ADMIN") {
			return "ADMIN_PROTECTED";
		}
		const user = await prisma.users.update({
			where: { id, user_role: { not: "ADMIN" } },
			data: {
				user_role: role,
			},
			select: adminUserSelect,
		});
		if (current.user_role !== role) {
			syncAdminRoom(user.id, role === "ADMIN");
			await notifyEventChange([user.id], { action: "role_changed", role }, null);
		}
		emitAdminRefresh("users");
		return user;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			const existing = await prisma.users.findUnique({
				where: { id },
				select: { id: true },
			});
			return existing ? "ADMIN_PROTECTED" : null;
		}
		throw err;
	}
}

async function updateUserStatus(
	id: string,
	status: boolean,
): Promise<AdminUserView | "ADMIN_PROTECTED" | null> {
	try {
		const user = await prisma.users.update({
			where: { id, user_role: { not: "ADMIN" } },
			data: {
				is_active: status,
				...(status === false && { refresh_token: null }),
			},
			select: adminUserSelect,
		});
		await notifyEventChange(
			[user.id],
			{ action: status ? "account_reactivated" : "account_deactivated" },
			null,
		);
		if (!status) {
			disconnectUser(user.id);
		}
		emitAdminRefresh("users");
		return user;
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			const existing = await prisma.users.findUnique({
				where: { id },
				select: { user_role: true },
			});
			return existing?.user_role === "ADMIN" ? "ADMIN_PROTECTED" : null;
		}
		throw err;
	}
}

type AffectedEvent = {
	eventId: string;
	remaining: number | null;
	published: boolean;
	title: string;
	organizerId: string | null;
};

type Snapshot = {
	id: string;
	user_role: string;
	avatar_path: string | null;
	events: { id: string; title: string; cover_path: string | null }[];
	organizer_applications: { document_path: string }[];
	tickets: { event_id: string }[];
};

type Deletion =
	| {
			user: { id: string };
			snapshot: Snapshot;
			affected: AffectedEvent[];
			ticketHolders: { event_id: string; user_id: string }[];
	  }
	| "ADMIN_PROTECTED"
	| null;

type LockedEvent = {
	id: string;
	title: string;
	organizer_id: string | null;
	event_status: string;
	event_capacity: number | null;
};

async function publishUserDeletion(
	deletion: Exclude<Deletion, "ADMIN_PROTECTED" | null>,
	actorId?: string,
): Promise<void> {
	const { user, snapshot, affected, ticketHolders } = deletion;

	disconnectUser(user.id);

	for (const event of affected) {
		if (event.published && event.remaining !== null) {
			emitEventInventory(event.eventId, event.remaining);
		}
	}

	const notifiedEventIds = new Set<string>();
	for (const event of affected) {
		if (
			notifiedEventIds.has(event.eventId) ||
			!event.organizerId ||
			event.organizerId === user.id ||
			event.organizerId === actorId
		) {
			continue;
		}
		notifiedEventIds.add(event.eventId);
		await notifyEventChange(
			[event.organizerId],
			{ action: "attendee_removed", eventTitle: event.title },
			event.eventId,
		);
	}

	for (const event of snapshot.events) {
		const holderIds = ticketHolders
			.filter((ticket) => ticket.event_id === event.id && ticket.user_id !== actorId)
			.map((ticket) => ticket.user_id);
		if (holderIds.length === 0) {
			continue;
		}
		await notifyEventChange(
			holderIds,
			{ action: "event_deleted", eventTitle: event.title },
			null,
		);
	}

	await removeImage(snapshot.avatar_path, "avatar");
	for (const event of snapshot.events) {
		await removeCoverIfUnused(event.cover_path);
	}
	for (const application of snapshot.organizer_applications) {
		await removePdf(application.document_path);
	}
	emitAdminRefresh("users");
	if (snapshot.events.length > 0 || affected.some((event) => event.remaining !== null)) {
		emitAdminRefresh("events");
	}
	if (snapshot.organizer_applications.length > 0) {
		emitAdminRefresh("applications");
	}
}

async function adminDeleteUserById(
	id: string,
	actorId?: string,
): Promise<{ id: string } | "ADMIN_PROTECTED" | null> {
	let deletion: Deletion;
	try {
		deletion = await prisma.$transaction(async (tx) => {
			const lockKey = id.toLowerCase();
			if (typeof tx.$queryRaw === "function") {
				await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))::text AS lock`;
				await tx.$queryRaw`SELECT id FROM "users" WHERE id = ${id} FOR UPDATE`;
			}
			const snapshot = await tx.users.findUnique({
				where: { id },
				select: {
					id: true,
					user_role: true,
					avatar_path: true,
					events: {
						select: { id: true, title: true, cover_path: true },
					},
					organizer_applications: { select: { document_path: true } },
					tickets: {
						where: { status: { not: "cancelled" } },
						select: { event_id: true },
					},
				},
			});
			if (!snapshot) {
				return null;
			}
			if (snapshot.user_role === "ADMIN") {
				return "ADMIN_PROTECTED";
			}

			const ownEventIds = new Set(snapshot.events.map((event) => event.id.toLowerCase()));
			const ticketHolders = await tx.tickets.findMany({
				where: {
					event_id: { in: [...ownEventIds] },
					status: { in: [ticket_status.active, ticket_status.used] },
					user_id: { not: id },
				},
				select: { event_id: true, user_id: true },
				distinct: ["event_id", "user_id"],
			});

			const user = await tx.users.delete({
				where: { id, user_role: { not: "ADMIN" } },
				select: { id: true },
			});

			const affectedEventIds = [
				...new Set(
					snapshot.tickets
						.map((ticket) => ticket.event_id.toLowerCase())
						.filter((eventId) => !ownEventIds.has(eventId)),
				),
			].sort();

			let lockedEvents: LockedEvent[] = [];
			if (affectedEventIds.length > 0) {
				lockedEvents = await tx.$queryRaw<LockedEvent[]>`
					SELECT e.id, e.title, e.organizer_id, e.event_status, e.event_capacity
					FROM "events" e
					WHERE e.id IN (${Prisma.join(affectedEventIds)})
					ORDER BY e.id ASC
					FOR UPDATE`;
			}

			const counts = new Map<string, number>();
			if (affectedEventIds.length > 0) {
				const groups = await tx.tickets.groupBy({
					by: ["event_id"],
					where: {
						event_id: { in: affectedEventIds },
						status: { not: "cancelled" },
					},
					_count: true,
				});
				for (const group of groups) {
					const eventId = String(group.event_id).toLowerCase();
					const count = group._count as number | { _all?: number };
					counts.set(eventId, typeof count === "number" ? count : (count?._all ?? 0));
				}
			}

			const affected: AffectedEvent[] = [];
			for (const event of lockedEvents) {
				let remaining: number | null = null;
				if (event.event_capacity !== null) {
					remaining = Math.max(
						event.event_capacity - (counts.get(event.id.toLowerCase()) ?? 0),
						0,
					);
					await tx.events.update({
						where: { id: event.id },
						data: { remaining_tickets: remaining },
					});
				}
				affected.push({
					eventId: event.id,
					remaining,
					published: event.event_status === "published",
					title: event.title,
					organizerId: event.organizer_id,
				});
			}

			return { user, snapshot, affected, ticketHolders };
		});
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			const existing = await prisma.users.findUnique({
				where: { id },
				select: { user_role: true },
			});
			return existing?.user_role === "ADMIN" ? "ADMIN_PROTECTED" : null;
		}
		throw err;
	}
	if (!deletion) {
		return null;
	}
	if (deletion === "ADMIN_PROTECTED") {
		return "ADMIN_PROTECTED";
	}
	await publishUserDeletion(deletion, actorId);
	return deletion.user;
}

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
			orderBy: [{ created_at: "desc" }, { id: "asc" }],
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

async function adminApproveEventById(
	id: string,
	actorId?: string,
): Promise<AdminEventDetail | null> {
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
		if (event.organizer_id !== actorId) {
			await notifyUser(
				event.organizer_id,
				"announcement",
				{
					action: "event_approved",
				},
				event.id,
			);
		}
		emitAdminRefresh("events");
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminRejectEventById(
	id: string,
	reason: string,
	actorId?: string,
): Promise<AdminEventDetail | null> {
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
		if (event.organizer_id !== actorId) {
			await notifyUser(
				event.organizer_id,
				"announcement",
				{
					action: "event_rejected",
					rejectionReason: reason,
				},
				event.id,
			);
		}
		emitAdminRefresh("events");
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminSuspendEventById(
	id: string,
	actorId?: string,
): Promise<AdminEventDetail | null> {
	try {
		const current = await prisma.events.findUnique({
			where: { id },
			select: { title: true, organizer_id: true },
		});
		if (!current) {
			return null;
		}
		const { event, holders } = await prisma.$transaction(async (tx) => {
			const event = await tx.events.update({
				where: {
					id,
					event_status: { in: ["approved", "published"] },
				},
				data: {
					event_status: "suspended",
				},
				select: adminEventSelect,
			});
			const holders = await findActiveHolders(tx, id);
			return { event, holders };
		});
		await notifyEventChange(
			holderRecipients(current.organizer_id, holders, actorId),
			{ action: "event_suspended", eventTitle: current.title },
			id,
		);
		emitAdminRefresh("events");
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminRestoreEventById(
	id: string,
	actorId?: string,
): Promise<AdminEventDetail | null> {
	try {
		const current = await prisma.events.findUnique({
			where: { id },
			select: { title: true, organizer_id: true },
		});
		if (!current) {
			return null;
		}
		const { event, holders } = await prisma.$transaction(async (tx) => {
			const event = await tx.events.update({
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
			const holders = await findActiveHolders(tx, id);
			return { event, holders };
		});
		await notifyEventChange(
			holderRecipients(current.organizer_id, holders, actorId),
			{ action: "event_restored", eventTitle: current.title },
			id,
		);
		emitAdminRefresh("events");
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function adminDeleteById(
	id: string,
	actorId?: string,
): Promise<{ id: string } | "INVALID_STATUS" | null> {
	return deleteEventRecord(id, actorId);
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
		orderBy: [{ created_at: "desc" }, { id: "asc" }],
		select: {
			id: true,
			title: true,
			event_status: true,
			start_date: true,
			cover_path: true,
			_count: {
				select: {
					tickets: {
						where: {
							status: {
								in: ["active", "used"],
							},
						},
					},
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

type AdminApplicationRow = Prisma.organizer_applicationsGetPayload<{
	select: typeof adminApplicationSelect;
}>;

export interface AdminOrganizerApplicationQueryParams {
	page?: number;
	limit?: number;
	status?: "pending" | "approved" | "rejected";
	search?: string;
}

async function adminFetchOrganizerApplications(
	query: AdminOrganizerApplicationQueryParams = {},
): Promise<{ applications: AdminApplicationRow[]; totalCount: number }> {
	const where: Prisma.organizer_applicationsWhereInput = {};
	if (query.status) {
		where.status = query.status;
	}
	if (query.search) {
		where.users = {
			display_name: {
				contains: query.search,
				mode: "insensitive",
			},
		};
	}
	const { paginated, page, limit } = resolveOptionalPagination(query);
	const orderBy: Prisma.organizer_applicationsOrderByWithRelationInput[] = [
		{ submitted_at: "desc" },
		{ id: "asc" },
	];

	let applications: AdminApplicationRow[];
	let totalCount: number;
	if (paginated) {
		[applications, totalCount] = await prisma.$transaction([
			prisma.organizer_applications.findMany({
				where,
				skip: (page - 1) * limit,
				take: limit,
				orderBy,
				select: adminApplicationSelect,
			}),
			prisma.organizer_applications.count({ where }),
		]);
	} else {
		applications = await prisma.organizer_applications.findMany({
			where,
			orderBy,
			select: adminApplicationSelect,
		});
		totalCount = applications.length;
	}
	return { applications, totalCount };
}

type Approval = { application: AdminApplicationRow; promoted: boolean };

async function adminApproveOrganizerApplication(id: string) {
	let result: Approval | "NOT_PENDING" | null;
	try {
		result = await prisma.$transaction(async (tx) => {
			const target = await tx.organizer_applications.findUnique({
				where: { id },
				select: { user_id: true },
			});
			if (target?.user_id && typeof tx.$queryRaw === "function") {
				const lockKey = target.user_id.toLowerCase();
				await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))::text AS lock`;
				await tx.$queryRaw`SELECT id FROM "users" WHERE id = ${target.user_id} FOR UPDATE`;
			}

			const application = await tx.organizer_applications.update({
				where: { id, status: "pending" },
				data: { status: "approved" },
				select: adminApplicationSelect,
			});

			let promoted = false;
			if (application.users.user_role === "USER") {
				const { count } = await tx.users.updateMany({
					where: { id: application.user_id, user_role: "USER" },
					data: { user_role: "ORGANIZER" },
				});
				promoted = count === 1;
				if (promoted) {
					application.users.user_role = "ORGANIZER";
				}
			}

			return { application, promoted };
		});
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			const existing = await prisma.organizer_applications.findUnique({
				where: { id },
				select: { id: true },
			});
			result = existing ? ("NOT_PENDING" as const) : null;
		} else {
			throw err;
		}
	}
	if (result && result !== "NOT_PENDING") {
		await notifyEventChange(
			[result.application.user_id],
			{ action: "application_approved" },
			null,
		);
		emitAdminRefresh("applications");
		if (result.promoted) {
			emitAdminRefresh("users");
		}
	}
	return result && result !== "NOT_PENDING" ? result.application : result;
}

async function adminRejectOrganizerApplication(id: string) {
	let updated: AdminApplicationRow | "NOT_PENDING" | null;
	try {
		updated = await prisma.organizer_applications.update({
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
			updated = existing ? ("NOT_PENDING" as const) : null;
		} else {
			throw err;
		}
	}
	if (updated && updated !== "NOT_PENDING") {
		await notifyEventChange([updated.user_id], { action: "application_rejected" }, null);
		emitAdminRefresh("applications");
	}
	return updated;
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
