import express from "express";
import {authenticateUser} from "../middleware/authMiddleware.js"
import {authorizeRoles} from "../middleware/authorizeRoles.js"
import {getEvents, getEvent, createEvent} from "../controllers/eventController.js";


const router = express.Router();

router.get("/", getEvents);
router.get("/:id", getEvent);
router.post("/", authenticateUser, authorizeRoles("ORGANIZER", "ADMIN"), createEvent);
// router.put("/:id", updateEvent);
// router.delete("/:id", deleteEvent);

export default router;