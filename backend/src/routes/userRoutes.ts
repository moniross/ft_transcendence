import express from "express";
import {
	getUsers,
	getUser,
	getMe,
	putMe,
	putPreferences,
	putAvatar,
	deleteAvatar,
	putBanner,
	deleteBanner,
	getMyApplication,
	postApplication,
	deleteApplication,
} from "../controllers/userController.js";
import { authenticateUser, optionalAuthenticateUser } from "../middleware/authMiddleware.js";
import { uploadImage, uploadPdf } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", optionalAuthenticateUser, getUsers);
router.get("/me", authenticateUser, getMe);
router.put("/me", authenticateUser, putMe);
router.put("/avatar", authenticateUser, uploadImage, putAvatar);
router.delete("/avatar", authenticateUser, deleteAvatar);
router.put("/banner", authenticateUser, uploadImage, putBanner);
router.delete("/banner", authenticateUser, deleteBanner);
router.put("/preferences", authenticateUser, putPreferences);
router.get("/organizer-applications/me", authenticateUser, getMyApplication);
router.post("/organizer-applications", authenticateUser, uploadPdf, postApplication);
router.delete("/organizer-applications/:id", authenticateUser, deleteApplication);
router.get("/:id", getUser);

export default router;
