import express from "express";
import type { Request, Response } from "express";
import { prisma } from "../config/prisma.js";

const router = express.Router();

router.get("/", async (req: Request, res: Response) => {
	try {
		await prisma.$queryRaw`SELECT 1`;
		res.status(200).json({
			status: "success",
			message: "Database connection is healthy",
			timestamp: new Date().toISOString(),
		});
	} catch (err: unknown) {
		const message = err instanceof Error ? err.message : "Database error";
		console.error("database error:", message);
		res.status(503).json({
			status: "error",
			message: "Database connection failed",
		});
	}
});

export default router;
