import express from "express";
import {
	getUserTickets,
	getUserTicketById,
	createUserTicket,
	getOrgAllTickets,
	getOrgTicketById,
	getAllTickets,
	getTicketById,
	cancelUserTicket,
	checkinTicket,
} from "../controllers/ticketController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = express.Router();

router.get("/me", authenticateUser, authorizeRoles("USER"), getUserTickets);
router.get("/me/:id", authenticateUser, authorizeRoles("USER"), getUserTicketById);
router.post("/me", authenticateUser, authorizeRoles("USER"), createUserTicket);
router.put("/me/:id", authenticateUser, authorizeRoles("USER"), cancelUserTicket);

router.get("/organizer", authenticateUser, authorizeRoles("ORGANIZER"), getOrgAllTickets);
router.get("/organizer/:id", authenticateUser, authorizeRoles("ORGANIZER"), getOrgTicketById);
router.post("/organizer/check-in", authenticateUser, authorizeRoles("ORGANIZER"), checkinTicket);

router.get("/admin", authenticateUser, authorizeRoles("ADMIN"), getAllTickets);
router.get("/admin/:id", authenticateUser, authorizeRoles("ADMIN"), getTicketById);

export default router;
