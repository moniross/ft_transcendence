import express from "express";
import {getUsers, getUser, getMe} from "../controllers/userController.js"
import {authenticateToken} from "../middleware/authMiddleware.js"
const router = express.Router();

router.get("/", getUsers);
router.get("/me", authenticateToken, getMe);
router.get("/:id", getUser);

export default router;