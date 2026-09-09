import express from "express";
import {authenticateUser} from "../middleware/authMiddleware.js"
import {authorizeRoles} from "../middleware/authorizeRoles.js"
import {adminGetUsers, adminGetUser} from "../controllers/adminController.js";

const router = express.Router();

router.get("/users", authenticateUser, authorizeRoles("ADMIN"), adminGetUsers);
router.get("/users/:id", authenticateUser, authorizeRoles("ADMIN"), adminGetUser);
// router.patch("/users/:id/role", );
// router.pacth("/users/:id/status", );

export default router;