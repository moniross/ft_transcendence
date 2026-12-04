import express from "express";
import { createCheckout, getCheckoutStatus } from "../controllers/checkoutController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";

const router = express.Router();

router.post("/", authenticateUser, authorizeRoles("USER"), createCheckout);
router.get("/:sessionId", authenticateUser, authorizeRoles("USER"), getCheckoutStatus);

export default router;
