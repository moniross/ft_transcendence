import express from "express";
import {
	registerUser,
	loginUser,
	logoutUser,
	refreshToken,
} from "../controllers/authController.js";
import { googleOAuth, googleCallback } from "../controllers/googleAuthController.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.post("/refresh", refreshToken);

router.get("/google", googleOAuth);
router.get("/google/callback", googleCallback);

export default router;
