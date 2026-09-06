import {fetchAllEvents, fetchEventById, createEventRecord} from "../services/eventService.js";
import {z} from "zod";

const uuidSchema = z.string().uuid();

const eventSchema = z.object({
	title: z.string()
	.trim()
	.min(3, 'Title must be at least 3 characters')
	.max(255, 'Title must be less than 255 characters'),

	eventDesc: z.string()
	.trim()
	.max(1000, 'Description must be less than 1000 characters')
	.optional()
	.nullable(),

	coverImage: z.string()
	.url("Invalid image url")
	.optional()
	.nullable(),

	eventDate: z.string()
	.datetime("Invalid date format")
	.refine((date) => new Date(date) > new Date(), {
		message: "Event date must be in the future"
	}),

	eventLocation: z.string()
	.trim()
	.min(1, 'Location is required')
	.max(255, 'Location must be less than 255 characters'),

	eventCapacity: z.number()
	.int('Capacity must be an integer')
	.positive('Capacity must be greater than 0')
	.optional()
	.nullable(),

	price: z.number()
	.min(0, 'Price cannot be negative')
	.default(0),

	isPublished: z.boolean()
	.default(false),
	
	categoryId: z.string()
	.uuid('Invalid category ID format')
	.optional()
	.nullable()
})

async function getEvents(req, res) {
	try {
		const events = await fetchAllEvents();
		res.status(200).json({ status: "success", data: events});
	}
	catch (err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

async function getEvent(req, res) {
	try {
		const prased = uuidSchema.safeParse(req.params.id);
		if (!prased.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id"});
		}
		const event = await fetchEventById(prased.data);
		if (!event) {
			return res.status(404).json({status: "error", message: "Event not found"});
		}
		res.status(200).json({ status: "success", data: event});
	}
	catch (err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

async function createEvent(req, res) {
	try {
		const parsedData = eventSchema.safeParse(req.body);
		if (!parsedData.success) {
			return res.status(400).json({ status: "error", message: parsedData.error.issues[0].message});
		}
		const eventData = {...parsedData.data, organizerId: req.user.id};
		const newEvent = await createEventRecord(eventData);
		res.status(201).json({ status: "success", data: newEvent});
	}
	catch (err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

export {getEvents, getEvent, createEvent}
