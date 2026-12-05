import express from "express";
import { authenticateUser, authAccessToken } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import {
	adminGetUsers,
	adminGetUser,
	changeUserRole,
	changeUserStatus,
	adminDeleteUser,
	adminGetEvents,
	adminGetEvent,
	adminApproveEvent,
	adminRejectEvent,
	adminSuspendEvent,
	adminRestoreEvent,
	adminDeleteEvent,
	adminGetStatus,
	adminDashboard,
	adminGetOrganizerApplications,
	adminApproveApplication,
	adminRejectApplication,
} from "../controllers/adminController.js";

const router = express.Router();
router.get("/dashboard", authenticateUser, authorizeRoles("ADMIN"), adminDashboard);
router.get("/status", authAccessToken, authorizeRoles("ADMIN"), adminGetStatus);
router.get("/users", authenticateUser, authorizeRoles("ADMIN"), adminGetUsers);
router.get("/users/:id", authenticateUser, authorizeRoles("ADMIN"), adminGetUser);
router.patch("/users/:id/role", authenticateUser, authorizeRoles("ADMIN"), changeUserRole);
router.patch("/users/:id/status", authenticateUser, authorizeRoles("ADMIN"), changeUserStatus);
router.delete("/users/:id", authenticateUser, authorizeRoles("ADMIN"), adminDeleteUser);

router.get("/events", authenticateUser, authorizeRoles("ADMIN"), adminGetEvents);
router.get("/events/:id", authenticateUser, authorizeRoles("ADMIN"), adminGetEvent);
router.patch("/events/:id/approve", authenticateUser, authorizeRoles("ADMIN"), adminApproveEvent);
router.patch("/events/:id/reject", authenticateUser, authorizeRoles("ADMIN"), adminRejectEvent);
router.patch("/events/:id/suspend", authenticateUser, authorizeRoles("ADMIN"), adminSuspendEvent);
router.patch("/events/:id/restore", authenticateUser, authorizeRoles("ADMIN"), adminRestoreEvent);
router.delete("/events/:id", authenticateUser, authorizeRoles("ADMIN"), adminDeleteEvent);

router.get(
	"/organizer-applications",
	authenticateUser,
	authorizeRoles("ADMIN"),
	adminGetOrganizerApplications,
);
router.patch(
	"/organizer-applications/:id/approve",
	authenticateUser,
	authorizeRoles("ADMIN"),
	adminApproveApplication,
);
router.patch(
	"/organizer-applications/:id/reject",
	authenticateUser,
	authorizeRoles("ADMIN"),
	adminRejectApplication,
);

export default router;
