import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type { Event, EventWithDetails, CreateEventParams } from "../types/event.types.js";

async function fetchAllEvents(): Promise<EventWithDetails[]> {
	const events = await prisma.events.findMany({
		where: {
			is_published: true,
			event_status: "published",
		},
		select: {
			id: true,
			title: true,
			event_desc: true,
			cover_image: true,
			event_date: true,
			event_location: true,
			price: true,
			is_published: true,
			categories: {
				select: {
					categorie_name: true,
				},
			},
			users: {
				select: {
					display_name: true,
					avatar_url: true,
					email: true,
				},
			},
		},
	});
	return events.map((e) => ({
		id: e.id,
		title: e.title,
		event_desc: e.event_desc,
		cover_image: e.cover_image,
		event_date: e.event_date,
		event_location: e.event_location,
		price: e.price.toString(),
		is_published: e.is_published,
		categorie_name: e.categories?.categorie_name ?? null,
		organizer_name: e.users?.display_name,
		organizer_avatar: e.users?.avatar_url,
		organizer_email: e.users?.email,
	}));
}

async function fetchEventById(id: string): Promise<EventWithDetails | null> {
	const event = await prisma.events.findUnique({
		where: { id },
		select: {
			id: true,
			title: true,
			event_desc: true,
			cover_image: true,
			event_date: true,
			event_location: true,
			price: true,
			is_published: true,
			event_status: true,
			organizer_id: true,
			categories: {
				select: {
					categorie_name: true,
				},
			},
			users: {
				select: {
					display_name: true,
					avatar_url: true,
					email: true,
				},
			},
		},
	});
	if (!event) return null;
	return {
		id: event.id,
		title: event.title,
		event_desc: event.event_desc,
		cover_image: event.cover_image,
		event_date: event.event_date,
		event_location: event.event_location,
		price: event.price.toString(),
		is_published: event.is_published,
		event_status: event.event_status,
		organizer_id: event.organizer_id,
		categorie_name: event.categories?.categorie_name ?? null,
		organizer_name: event.users.display_name,
		organizer_avatar: event.users.avatar_url,
		organizer_email: event.users.email,
	};
}

async function createEventRecord({
	title,
	eventDesc = null,
	coverImage = null,
	eventDate,
	eventLocation,
	eventCapacity,
	price = 0.0,
	isPublished = false,
	categoryId = null,
	organizerId,
}: CreateEventParams): Promise<Event> {
	const event = await prisma.events.create({
		data: {
			title,
			event_desc: eventDesc,
			cover_image: coverImage,
			event_date: eventDate,
			event_location: eventLocation,
			event_capacity: eventCapacity,
			price,
			is_published: isPublished,
			category_id: categoryId,
			organizer_id: organizerId,
		},
	});
	return {
		...event,
		price: event.price.toString(),
	};
}

async function updateEventRecord(id: string, data: Partial<CreateEventParams>): Promise<Event> {
	const updatedEvent = await prisma.events.update({
		where: { id },
		data: {
			title: data.title,
			event_desc: data.eventDesc,
			cover_image: data.coverImage,
			event_date: data.eventDate,
			event_location: data.eventLocation,
			event_capacity: data.eventCapacity,
			price: data.price,
			is_published: data.isPublished,
			category_id: data.categoryId,
		},
	});
	return { ...updatedEvent, price: updatedEvent.price.toString() };
}

async function deleteEventRecord(id: string): Promise<{ id: string } | null> {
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

async function submitEventRecord(id: string): Promise<Event | null> {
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
		return { ...event, price: event.price.toString() };
	} catch (err: unknown) {
		if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
			return null;
		}
		throw err;
	}
}

async function publishEventRecord(id: string): Promise<Event | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: "approved",
			},
			data: {
				event_status: "published",
				is_published: true,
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

async function unpublishEventRecord(id: string): Promise<Event | null> {
	try {
		const event = await prisma.events.update({
			where: {
				id,
				event_status: "published",
			},
			data: {
				event_status: "draft",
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

async function autoCompleteEvent(): Promise<number> {
	const result = await prisma.events.updateMany({
		where: {
			event_status: "published",
			event_date: { lt: new Date() },
		},
		data: {
			event_status: "completed",
			is_published: false,
		},
	});
	return result.count;
}

export {
	fetchAllEvents,
	fetchEventById,
	createEventRecord,
	updateEventRecord,
	deleteEventRecord,
	submitEventRecord,
	publishEventRecord,
	unpublishEventRecord,
	autoCompleteEvent,
};
