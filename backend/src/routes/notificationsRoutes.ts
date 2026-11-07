import { Router } from "express";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
import {
	getNotifications,
	readNotifications,
	readNotificationById,
} from "../services/notificationsService.js";

const router = Router();

router.get("/", authenticateUser, authorizeRoles("ORGANIZER", "USER"), getNotifications);
router.patch("/", authenticateUser, authorizeRoles("ORGANIZER", "USER"), readNotifications);
router.patch("/:id", authenticateUser, authorizeRoles("ORGANIZER", "USER"), readNotificationById);

export default router;
