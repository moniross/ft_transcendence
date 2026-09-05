import {fetchAllEvents} from "../services/eventService.js";
import {z} from "zod";

const uuidSchema = z.string().uuid();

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
		uuidSchema.safeParse(req.params.id);
		const events = await fetchAllEvents(id);
		res.status(200).json({ status: "success", data: events});
	}
	catch (err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

export {getEvents, getEvent}
