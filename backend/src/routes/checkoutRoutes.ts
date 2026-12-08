import express from "express";
import {
	cancelCheckout,
	createCheckout,
	getCheckoutStatus,
} from "../controllers/checkoutController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = express.Router();

router.post("/", authenticateUser, authorizeRoles("USER"), createCheckout);
router.get("/:sessionId", authenticateUser, authorizeRoles("USER"), getCheckoutStatus);
router.post("/:ticketId/cancel", authenticateUser, authorizeRoles("USER"), cancelCheckout);

export default router;
