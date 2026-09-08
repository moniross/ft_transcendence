import {fetchAllEvents, fetchEventById, createEventRecord, buildUpdateEventQuery, updateEventRecord, deleteEventRecord} from "../services/eventService.js";
import {createEventSchema , updateEventSchema} from "../validations/eventValidation.js"
import {uuidSchema} from "../validations/globalValidation.js";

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
		const parsedData = createEventSchema.safeParse(req.body);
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

async function updateEvent(req, res) {
	try {
		const prasedId = uuidSchema.safeParse(req.params.id);
		if (!prasedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id"});
		}
		const event = await fetchEventById(prasedId.data);
		if (!event) {
			return res.status(404).json({status: "error", message: "Event not found"});
		}
		if (req.user.id != event.organizer_id && req.user.role != "ADMIN") {
			return res.status(403).json({ status: "error", message: "You are not authorized to modify this event"});
		}
		const parsedData = updateEventSchema.safeParse(req.body);
		if (!parsedData.success) {
			return res.status(400).json({ status: "error", message: parsedData.error.issues[0].message});
		}
		if (Object.keys(parsedData.data).length === 0) {
			return res.status(400).json({ status: "error", message: "No data provided to update"});
		}
		const { query, values } = buildUpdateEventQuery(prasedId.data, parsedData.data);
		const newEvent = await updateEventRecord(query, values);
		res.status(200).json({ status: "success", data: newEvent});
	}
	catch (err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

async function deleteEvent(req, res) {
	try {
		const prasedId = uuidSchema.safeParse(req.params.id);
		if (!prasedId.success) {
			return res.status(400).json({ status: "error", message: "Invalid event id"});
		}
		const event = await fetchEventById(prasedId.data);
		if (!event) {
			return res.status(404).json({status: "error", message: "Event not found"});
		}
		if (req.user.id != event.organizer_id && req.user.role != "ADMIN") {
			return res.status(403).json({ status: "error", message: "You are not authorized to modify this event"});
		}
		const deletedEvent = await deleteEventRecord(prasedId.data);
		res.status(200).json({ status: "success", message: "Event deleted successfully"});
	}
	catch (err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}


export {getEvents, getEvent, createEvent, updateEvent, deleteEvent}
