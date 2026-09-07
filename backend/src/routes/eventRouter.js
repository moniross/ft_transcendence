import express from "express";
import {authenticateUser} from "../middleware/authMiddleware.js"
import {authorizeRoles} from "../middleware/authorizeRoles.js"
import {getEvents, getEvent, createEvent, updateEvent, deleteEvent} from "../controllers/eventController.js";


const router = express.Router();

router.get("/", getEvents);
router.get("/:id", getEvent);
router.post("/", authenticateUser, authorizeRoles("ORGANIZER", "ADMIN"), createEvent);
router.put("/:id" ,authenticateUser, authorizeRoles("ORGANIZER", "ADMIN"), updateEvent);
router.delete("/:id", authenticateUser, authorizeRoles("ORGANIZER", "ADMIN"), deleteEvent);

export default router;