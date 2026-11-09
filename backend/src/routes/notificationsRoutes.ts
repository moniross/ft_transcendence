import { Router } from "express";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
import {
	getNotifications,
	readNotifications,
	readNotificationById,
} from "../controllers/notificationsController.js";

const router = Router();

router.get("/", authenticateUser, authorizeRoles("ADMIN", "ORGANIZER", "USER"), getNotifications);
router.patch(
	"/",
	authenticateUser,
	authorizeRoles("ADMIN", "ORGANIZER", "USER"),
	readNotifications,
);
router.patch(
	"/:id",
	authenticateUser,
	authorizeRoles("ADMIN", "ORGANIZER", "USER"),
	readNotificationById,
);

export default router;
