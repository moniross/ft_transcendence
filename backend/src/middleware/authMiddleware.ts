import { verifyAccessToken } from "../utils/jwt.js";
import { checkUserById } from "../services/userService.js";
import { removeRefreshToken } from "../services/authService.js";
import type { Request, Response, NextFunction } from "express";
import type { Socket, ExtendedError } from "socket.io";
import jwt from "jsonwebtoken";
import { socketAuthError } from "../utils/errors.js";

async function authenticateUser(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void | Response> {
	const authHeader = req.headers["authorization"];
	if (!authHeader || !authHeader.startsWith("Bearer ")) {
		return res.status(401).json({
			status: "error",
			code: "TOKEN_MISSING",
			message: "access token required",
		});
	}
	const token = authHeader.split(" ")[1];
	try {
		const payload = verifyAccessToken(token);
		const user = await checkUserById(payload.id);
		if (!user || !user.is_active) {
			const refreshToken = req.cookies?.refreshToken;
			if (refreshToken) {
				await removeRefreshToken(refreshToken);
			}
			res.clearCookie("refreshToken", {
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				path: "/api/auth",
			});
			return res.status(403).json({
				status: "error",
				code: "USER_INACTIVE",
				message: "Your account has been deactivated",
			});
		}
		req.user = { ...payload, role: user.user_role };
		next();
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(401).json({
			status: "error",
			code: err instanceof jwt.TokenExpiredError ? "TOKEN_EXPIRED" : "TOKEN_INVALID",
			message: "Invalid or expired token",
		});
	}
}

async function optionalAuthenticateUser(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void> {
	const authHeader = req.headers["authorization"];
	if (authHeader && authHeader.startsWith("Bearer ")) {
		const token = authHeader.split(" ")[1];
		try {
			const payload = verifyAccessToken(token);
			const user = await checkUserById(payload.id);
			if (user && user.is_active) {
				req.user = { ...payload, role: user.user_role };
			}
		} catch {
		}
	}
	next();
}

async function authenticateSocketUser(
	socket: Socket,
	next: (err?: ExtendedError) => void,
): Promise<void> {
	const token = socket.handshake.auth?.token;

	if (typeof token !== "string") {
		return next(socketAuthError("TOKEN_MISSING", "Token missing"));
	}

	try {
		const payload = verifyAccessToken(token);
		const user = await checkUserById(payload.id);

		if (!user) {
			return next(socketAuthError("AUTH_ERROR", "Authentication failed"));
		}

		if (!user.is_active) {
			return next(socketAuthError("USER_INACTIVE", "User is inactive"));
		}
		socket.data.userId = user.id;
		socket.data.role = user.user_role;
		next();
	} catch (e) {
		if (e instanceof jwt.TokenExpiredError) {
			return next(socketAuthError("TOKEN_EXPIRED", "Token expired"));
		}

		if (e instanceof jwt.JsonWebTokenError) {
			return next(socketAuthError("TOKEN_INVALID", "Token invalid"));
		}
		return next(socketAuthError("AUTH_ERROR", "Authentication failed"));
	}
}

export { authenticateUser, optionalAuthenticateUser, authenticateSocketUser };
