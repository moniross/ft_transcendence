import { Prisma, ticket_status } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import { calculateRemainingTickets } from "../utils/ticketInventory.js";
import type {
	Event,
	EventStatus,
	EventWithDetails,
	CreateEventParams,
	EventQueryInput,
	OrganizerEvent,
} from "../types/event.types.js";
import type { EventSort, organizerEventsQuerySchema } from "../validations/eventValidation.js";
import type { z } from "zod";
import {
	findActiveHolders,
	holderRecipients,
	notifyEventChange,
	notifyUser,
} from "./notificationsService.js";
import { emitAdminRefresh, emitEventInventory } from "../config/socket.js";
import { removeImage } from "../utils/image.js";
import { AppError } from "../utils/errors.js";
import { resolveOptionalPagination } from "../utils/pagination.js";

const eventFieldsSelect = {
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
	organizer_id: true,
	category_id: true,
	created_at: true,
	categories: {
		select: {
			id: true,
			categorie_name: true,
		},
	},
} as const satisfies Prisma.eventsSelect;

const publicEventSelect = {
	...eventFieldsSelect,
	users: {
		select: {
			display_name: true,
			email: true,
			avatar_path: true,
		},
	},
} as const satisfies Prisma.eventsSelect;

type PublicEventRecord = Prisma.eventsGetPayload<{ select: typeof publicEventSelect }>;
export type PublicEvent = Omit<PublicEventRecord, "price"> & { price: string };

const eventWithDetailsSelect = {
	...publicEventSelect,
	rejection_reason: true,
} as const satisfies Prisma.eventsSelect;

const eventSortOptions: Record<EventSort, Prisma.eventsOrderByWithRelationInput[]> = {
	"start_date:asc": [{ start_date: "asc" }, { id: "asc" }],
	"start_date:desc": [{ start_date: "desc" }, { id: "asc" }],
	"price:asc": [{ price: "asc" }, { id: "asc" }],
	"price:desc": [{ price: "desc" }, { id: "asc" }],
	"created_at:desc": [{ created_at: "desc" }, { id: "asc" }],
};

const organizerEventSortOptions: Record<
	"created_at:desc" | "start_date:asc" | "start_date:desc",
	Prisma.eventsOrderByWithRelationInput[]
> = {
	"created_at:desc": eventSortOptions["created_at:desc"],
	"start_date:asc": eventSortOptions["start_date:asc"],
	"start_date:desc": eventSortOptions["start_date:desc"],
};

function keywordFilter(term: string): Prisma.eventsWhereInput {
	return {
		OR: [
			{ title: { contains: term, mode: "insensitive" } },
			{ event_desc: { contains: term, mode: "insensitive" } },
		],
	};
}

function buildEventWhere(query: EventQueryInput): Prisma.eventsWhereInput {
	const filters: Prisma.eventsWhereInput[] = [];

	if (query.q) {
		filters.push(keywordFilter(query.q));
	}

	if (query.categoryId) {
		filters.push({ category_id: query.categoryId });
	}

	if (query.location) {
		filters.push({
			event_location: { contains: query.location, mode: "insensitive" },
		});
	}

	if (query.isFree === true) {
		filters.push({ price: 0 });
	} else {
		if (query.isFree === false) {
			filters.push({ price: { gt: 0 } });
		}
		if (query.minPrice !== undefined || query.maxPrice !== undefined) {
			const price: Prisma.DecimalFilter = {};

			if (query.minPrice !== undefined) {
				price.gte = query.minPrice;
			}
			if (query.maxPrice !== undefined) {
				price.lte = query.maxPrice;
			}
			filters.push({ price });
		}
	}

	if (query.from || query.to) {
		const startDate: Prisma.DateTimeFilter = {};

		if (query.from) {
			startDate.gte = new Date(query.from);
		}
		if (query.to) {
			startDate.lte = new Date(query.to);
		}
		filters.push({ start_date: startDate });
	}

	if (query.upcoming) {
		filters.push({ start_date: { gte: new Date() } });
	}

	return {
		event_status: "published",
		...(filters.length > 0 ? { AND: filters } : {}),
	};
}

async function fetchAllEvents(
	query: EventQueryInput,
): Promise<{ events: PublicEvent[]; pageCount: number; totalCount: number }> {
	const [events, meta] = await prisma.events
		.paginate({
			where: buildEventWhere(query),
			orderBy: eventSortOptions[query.sort],
			select: publicEventSelect,
		})
		.withPages({
			page: query.page,
			limit: query.limit,
			includePageCount: true,
		});

	return {
		events: events.map((event) => ({
			...event,
			price: event.price.toString(),
		})),
		pageCount: meta.pageCount,
		totalCount: meta.totalCount,
	};
}

type OrganizerEventQuery = z.infer<typeof organizerEventsQuerySchema>;

const organizerEventSelect = {
	...eventFieldsSelect,
	rejection_reason: true,
	updated_at: true,
	categories: {
		select: {
			categorie_name: true,
		},
	},
} as const satisfies Prisma.eventsSelect;

async function fetchEventsByOrganizer(
	organizerId: string,
	query: OrganizerEventQuery,
): Promise<{ events: OrganizerEvent[]; totalCount: number }> {
	const filters: Prisma.eventsWhereInput[] = [];

	if (query.status) {
		filters.push({ event_status: query.status });
	}
	if (query.search) {
		filters.push(keywordFilter(query.search));
	}

	const where: Prisma.eventsWhereInput = {
		organizer_id: organizerId,
		...(filters.length > 0 ? { AND: filters } : {}),
	};
	const { paginated, page, limit } = resolveOptionalPagination(query);
	const orderBy = organizerEventSortOptions[query.sort];

	let events: Prisma.eventsGetPayload<{ select: typeof organizerEventSelect }>[];
	let totalCount: number;
	if (paginated) {
		[events, totalCount] = await prisma.$transaction([
			prisma.events.findMany({
				where,
				skip: (page - 1) * limit,
				take: limit,
				orderBy,
				select: organizerEventSelect,
			}),
			prisma.events.count({ where }),
		]);
	} else {
		events = await prisma.events.findMany({ where, orderBy, select: organizerEventSelect });
		totalCount = events.length;
	}

	return {
		events: events.map((e) => ({
			...e,
			price: e.price.toString(),
		})),
		totalCount,
	};
}

async function fetchEventById(id: string): Promise<EventWithDetails | null> {
	const event = await prisma.events.findUnique({
		where: { id },
		select: eventWithDetailsSelect,
	});
	if (!event) {
		return null;
	}
	return {
		...event,
		price: event.price.toString(),
	};
}

async function removeCoverIfUnused(coverUrl: string | null | undefined): Promise<void> {
	if (!coverUrl) {
		return;
	}
	try {
		const referencedCount = await prisma.events.count({
			where: { cover_path: coverUrl },
		});
		if (referencedCount === 0) {
			await removeImage(coverUrl, "cover");
		}
	} catch (err: unknown) {
		console.error("Failed to check cover image references", err);
	}
}

async function assertCoverAvailable(
	db: Prisma.TransactionClient | typeof prisma,
	coverPath: string | null | undefined,
	excludeEventId?: string,
): Promise<void> {
	if (!coverPath) {
		return;
	}
	const where: Prisma.eventsWhereInput = { cover_path: coverPath };
	if (excludeEventId) {
		where.id = { not: excludeEventId };
	}
	const existing = await db.events.findFirst({
		where,
		select: { id: true },
	});
	if (existing) {
		throw new AppError(
			403,
			"Cover image is already assigned to another event",
			"EVENT_COVER_IN_USE",
		);
	}
}

async function cleanupUnusedCover(coverPath: unknown): Promise<void> {
	if (typeof coverPath === "string" && coverPath.length > 0) {
		await removeCoverIfUnused(coverPath);
	}
}

async function createEventRecord({
	title,
	eventDesc = null,
	coverPath = null,
	startDate,
	endDate,
	eventLocation,
	eventCapacity,
	price = 0.0,
	categoryId = null,
	organizerId,
}: CreateEventParams): Promise<Event> {
	try {
		await assertCoverAvailable(prisma, coverPath);
		const event = await prisma.events.create({
			data: {
				title,
				event_desc: eventDesc,
				cover_path: coverPath,
				start_date: startDate,
				end_date: endDate,
				event_location: eventLocation,
				event_capacity: eventCapacity,
				remaining_tickets: eventCapacity ?? null,
				price,
				category_id: categoryId,
				organizer_id: organizerId,
			},
		});
		emitAdminRefresh("events");
		await notifyEventChange(
			[organizerId],
			{ action: "event_created", eventTitle: event.title },
			event.id,
		);
		return {
			...event,
			price: event.price.toString(),
		};
	} catch (err: unknown) {
		await removeCoverIfUnused(coverPath);
		throw err;
	}
}

async function updateEventRecord(
	id: string,
	data: Partial<CreateEventParams>,
	actorId?: string,
): Promise<Event> {
	const current = await prisma.events.findUnique({ where: { id } });
	if (!current) {
		throw new AppError(404, "Event not found");
	}
	const toMinutes = (value: string | Date) => Math.floor(new Date(value).getTime() / 60000);
	const fields: string[] = [];
	if (
		(data.startDate !== undefined &&
			toMinutes(data.startDate) !== toMinutes(current.start_date)) ||
		(data.endDate !== undefined && toMinutes(data.endDate) !== toMinutes(current.end_date))
	) {
		fields.push("dates");
	}
	if (data.eventLocation !== undefined && data.eventLocation !== current.event_location) {
		fields.push("location");
	}
	if (
		data.price !== undefined &&
		data.price !== null &&
		data.price.toString() !== current.price.toString()
	) {
		fields.push("price");
	}
	if (data.eventCapacity !== undefined && data.eventCapacity !== current.event_capacity) {
		fields.push("capacity");
	}
	if (data.title !== undefined && data.title !== current.title) {
		fields.push("title");
	}
	if (data.eventDesc !== undefined && data.eventDesc !== current.event_desc) {
		fields.push("description");
	}
	if (data.categoryId !== undefined && data.categoryId !== current.category_id) {
		fields.push("category");
	}
	const previousCover = current.cover_path ?? null;
	const hasCoverChange = data.coverPath !== undefined && data.coverPath !== previousCover;
	if (hasCoverChange) {
		fields.push("cover");
	}
	try {
		const { updatedEvent, capacityChanged } = await prisma.$transaction(async (tx) => {
			let remainingTickets: number | null | undefined;
			let capacityChanged = false;

			if (data.eventCapacity !== undefined) {
				const locked = await tx.$queryRaw<{ event_capacity: number | null }[]>`
					SELECT e.event_capacity FROM "events" e WHERE e.id = ${id} FOR UPDATE`;
				const lockedCapacity = locked[0]?.event_capacity ?? null;
				capacityChanged = data.eventCapacity !== lockedCapacity;
				if (capacityChanged) {
					if (data.eventCapacity === null) {
						remainingTickets = null;
					} else {
						const soldTickets = await tx.tickets.count({
							where: {
								event_id: id,
								status: { not: ticket_status.cancelled },
							},
						});
						remainingTickets = calculateRemainingTickets(
							data.eventCapacity,
							soldTickets,
						);
					}
				}
			}

			if (hasCoverChange && data.coverPath) {
				await assertCoverAvailable(tx, data.coverPath, id);
			}

			const updatedEvent = await tx.events.update({
				where: { id },
				data: {
					title: data.title,
					event_desc: data.eventDesc,
					cover_path: data.coverPath,
					start_date: data.startDate,
					end_date: data.endDate,
					event_location: data.eventLocation,
					event_capacity: capacityChanged ? data.eventCapacity : undefined,
					remaining_tickets: remainingTickets,
					price: data.price,
					category_id: data.categoryId,
				},
			});
			return { updatedEvent, capacityChanged };
		});

		if (capacityChanged && updatedEvent.event_status === "published") {
			emitEventInventory(updatedEvent.id, updatedEvent.remaining_tickets);
		}
		emitAdminRefresh("events");

		if (hasCoverChange) {
			await removeCoverIfUnused(previousCover);
		}

		if (fields.length > 0) {
			try {
				const holders = await prisma.tickets.findMany({
					where: {
						event_id: id,
						user_id: { not: current.organizer_id },
						status: { in: [ticket_status.active, ticket_status.used] },
					},
					distinct: ["user_id"],
					select: { user_id: true },
				});
				const recipients = holders
					.map(({ user_id }) => user_id)
					.filter((userId) => userId !== actorId);
				if (actorId && actorId !== current.organizer_id) {
					recipients.push(current.organizer_id);
				}
				await notifyEventChange(
					recipients,
					{ action: "event_updated", eventTitle: updatedEvent.title, fields },
					id,
				);
			} catch (err) {
				console.error("Failed to notify event update:", err);
			}
		}
		return { ...updatedEvent, price: updatedEvent.price.toString() };
	} catch (err: unknown) {
		if (hasCoverChange) {
			await removeCoverIfUnused(data.coverPath);
		}
		throw err;
	}
}

const DELETABLE_EVENT_STATUSES: EventStatus[] = ["draft", "rejected", "suspended", "completed"];

async function deleteEventRecord(
	id: string,
	actorId?: string,
): Promise<{ id: string } | "INVALID_STATUS" | null> {
	const current = await prisma.events.findUnique({
		where: { id },
		select: { title: true, organizer_id: true, event_status: true },
	});
	if (!current) {
		return null;
	}
	if (!DELETABLE_EVENT_STATUSES.includes(current.event_status)) {
		return "INVALID_STATUS";
	}
	try {
		const { deleted, holders } = await prisma.$transaction(async (tx) => {
			const holders = await findActiveHolders(tx, id);
			const deleted = await tx.events.delete({
				where: { id, event_status: { in: DELETABLE_EVENT_STATUSES } },
				select: { id: true, cover_path: true },
			});
			return { deleted, holders };
		});
		await notifyEventChange(
			holderRecipients(current.organizer_id, holders, actorId),
			{ action: "event_deleted", eventTitle: current.title },
			null,
		);
		await removeCoverIfUnused(deleted.cover_path);
		emitAdminRefresh("events");
		return { id: deleted.id };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			const existing = await prisma.events.findUnique({
				where: { id },
				select: { id: true },
			});
			return existing ? "INVALID_STATUS" : null;
		}
		throw err;
	}
}

async function submitEventRecord(id: string, actorId?: string): Promise<Event | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: { in: ["draft", "rejected"] },
			},
			data: {
				event_status: "pending",
			},
		});
		emitAdminRefresh("events");
		await notifyUser(
			event.organizer_id,
			"announcement",
			{
				action: "event_submitted",
			},
			event.id,
		);
		try {
			const admins = await prisma.users.findMany({
				where: { user_role: "ADMIN", is_active: true },
				select: { id: true },
			});
			for (const admin of admins) {
				if (admin.id === actorId) {
					continue;
				}
				await notifyUser(
					admin.id,
					"announcement",
					{
						action: "event_awaiting",
					},
					event.id,
				);
			}
		} catch (err) {
			console.error("Failed to fetch admins:", err);
		}
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function publishEventRecord(id: string, actorId?: string): Promise<Event | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: "approved",
			},
			data: {
				event_status: "published",
			},
		});
		emitAdminRefresh("events");
		const holders = await findActiveHolders(prisma, id);
		const recipients = [...holders.map(({ user_id }) => user_id), event.organizer_id].filter(
			(userId) => userId !== actorId,
		);
		await notifyEventChange(
			recipients,
			{ action: "event_published", eventTitle: event.title },
			id,
		);
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function unpublishEventRecord(id: string, actorId: string): Promise<Event | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: "published",
			},
			data: {
				event_status: "draft",
			},
		});
		emitAdminRefresh("events");
		const holders = await findActiveHolders(prisma, id);
		const recipients = [...holders.map(({ user_id }) => user_id), event.organizer_id].filter(
			(userId) => userId !== actorId,
		);
		await notifyEventChange(
			recipients,
			{ action: "event_unpublished", eventTitle: event.title },
			id,
		);
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function autoCompleteEvent(): Promise<number> {
	const events = await prisma.events.findMany({
		where: {
			event_status: "published",
			end_date: { lt: new Date() },
		},
		select: { id: true, title: true, organizer_id: true },
	});
	let completed = 0;
	for (const event of events) {
		const { count } = await prisma.events.updateMany({
			where: { id: event.id, event_status: "published" },
			data: { event_status: "completed" },
		});
		if (count !== 1) {
			continue;
		}
		completed += 1;
		const holders = await findActiveHolders(prisma, event.id);
		await notifyEventChange(
			holderRecipients(event.organizer_id, holders),
			{ action: "event_completed", eventTitle: event.title },
			event.id,
		);
	}
	if (completed > 0) {
		emitAdminRefresh("events");
	}
	return completed;
}

export {
	fetchAllEvents,
	fetchEventsByOrganizer,
	fetchEventById,
	createEventRecord,
	updateEventRecord,
	deleteEventRecord,
	submitEventRecord,
	publishEventRecord,
	unpublishEventRecord,
	autoCompleteEvent,
	removeCoverIfUnused,
	cleanupUnusedCover,
};
