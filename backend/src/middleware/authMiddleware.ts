import { verifyAccessToken } from "../utils/jwt.js";
import { checkUserById } from "../services/userService.js";
import type { Request, Response, NextFunction } from "express";

async function authenticateUser(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void | Response> {
	const authHeader = req.headers["authorization"];
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		return res.status(401).json({ status: "error", message: "access token required" });
	}
	const token = authHeader.split(" ")[1];
	try {
		const payload = verifyAccessToken(token);
		req.user = payload;
		const user = await checkUserById(payload.id);
		if (!user || !user.is_active) {
			return res
				.status(403)
				.json({ status: "error", message: "Your account has been deactivated" });
		}
		next();
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(401).json({ status: "error", message: "Invalid or expired token" });
	}
}

export { authenticateUser };
