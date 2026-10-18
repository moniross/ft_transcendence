import express from "express";
import { getUsers, getUser, getMe } from "../controllers/userController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getUsers);
router.get("/me", authenticateUser, getMe);
router.get("/:id", getUser);

export default router;
