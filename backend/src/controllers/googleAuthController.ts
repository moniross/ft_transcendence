import {
	findUserByEmail,
	createUser,
	updateRefreshToken,
	findUserByGoogleID,
	updateAvatar,
} from "../services/authService.js";
import { generateRefreshToken } from "../utils/jwt.js";
import crypto from "crypto";
import type { Request, Response } from "express";
import type { User, AuthUserResponse } from "../types/user.types.js";
import { AppError } from "../utils/errors.js";
import { VALIDATION_LIMITS } from "../validations/globalValidation.js";

interface GoogleTokenResponse {
	access_token: string;
	expires_in: number;
	scope: string;
	token_type: string;
	id_token?: string;
	error?: string;
	error_description?: string;
}

interface GoogleUserInfo {
	sub: string;
	email: string;
	email_verified: boolean;
	name?: string;
	picture?: string;
	error?: string;
}

function googleOAuth(req: Request, res: Response): void {
	try {
		const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
		const state = crypto.randomBytes(32).toString("hex");
		res.cookie("oauth_state", state, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/api/auth",
			maxAge: 10 * 60 * 1000,
		});
		const params = new URLSearchParams({
			client_id: process.env.GOOGLE_CLIENT_ID || "",
			redirect_uri: process.env.GOOGLE_CLIENT_REDIRECT_URI || "",
			response_type: "code",
			scope: "openid email profile",
			state,
			prompt: "select_account",
		});
		res.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({
			status: "error",
			code: "INTERNAL_SERVER_ERROR",
			message: "Internal server error",
		});
	}
}

async function exchangeGoogleCode(code: string): Promise<GoogleTokenResponse> {
	const response = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body: new URLSearchParams({
			code,
			client_id: process.env.GOOGLE_CLIENT_ID || "",
			client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
			redirect_uri: process.env.GOOGLE_CLIENT_REDIRECT_URI || "",
			grant_type: "authorization_code",
		}),
	});
	const tokenData = (await response.json()) as GoogleTokenResponse;
	if (!response.ok || tokenData.error) {
		console.error("Token exchange failed:", tokenData.error, tokenData.error_description);
		throw new Error("Failed to exchange authorization code with Google");
	}
	return tokenData;
}

async function fetchGoogleUserInfo(accessToken: string): Promise<GoogleUserInfo> {
	const userInfo = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
		method: "GET",
		headers: {
			Authorization: `Bearer ${accessToken}`,
		},
	});
	const userInfoData = (await userInfo.json()) as GoogleUserInfo;
	if (!userInfo.ok || userInfoData.error) {
		console.error("UserInfo failed:", userInfoData.error);
		throw new Error("Failed to fetch Google profile");
	}

	if (typeof userInfoData.email !== "string" || userInfoData.email_verified !== true) {
		throw new AppError(403, "Your Google account email is not verified", "email_not_verified");
	}
	const email = userInfoData.email.trim().toLowerCase();
	if (!email) {
		throw new AppError(403, "Your Google account email is not verified", "email_not_verified");
	}
	return { ...userInfoData, email };
}

async function findOrCreateGoogleUser(
	userInfoData: GoogleUserInfo,
): Promise<User | AuthUserResponse> {
	const email = userInfoData.email.trim().toLowerCase();
	const { name, picture, sub } = userInfoData;
	let user: User | AuthUserResponse | null = await findUserByGoogleID(sub);
	if (!user) {
		const existingUser = await findUserByEmail(email);
		if (existingUser) {
			if (existingUser.hashed_password && !existingUser.google_id) {
				throw new AppError(
					409,
					"Account registered with email and password. Please sign in with your email and password.",
					"password_account_exists",
				);
			}
			throw new AppError(
				409,
				"An account with this email already exists",
				"email_already_registered",
			);
		}
		const raw = name?.trim() || email.split("@")[0].trim();
		let displayName = [...raw].slice(0, VALIDATION_LIMITS.DISPLAY_NAME_MAX).join("").trim();
		if (displayName.length < VALIDATION_LIMITS.DISPLAY_NAME_MIN) {
			displayName = "Eventra User";
		}
		const newUser = await createUser(email, null, displayName, sub);
		if (picture) {
			user = await updateAvatar(picture, newUser.id);
		} else {
			user = newUser;
		}
	}
	return user;
}

async function googleCallback(req: Request, res: Response): Promise<void | Response> {
	const frontendUrl = process.env.FRONTEND_URL || "https://localhost:8443";
	try {
		if (req.query.error) {
			console.error("Google OAuth error:", req.query.error);
			return res.redirect(
				`${frontendUrl}/login?error=${encodeURIComponent(req.query.error as string)}`,
			);
		}

		const cookieState = req.cookies?.oauth_state;
		const { state, code } = req.query as { state?: string; code?: string };
		if (!state || !cookieState || state !== cookieState) {
			return res.redirect(`${frontendUrl}/login?error=session_expired`);
		}
		if (!code) {
			return res.redirect(`${frontendUrl}/login?error=missing_authorization_code`);
		}

		res.clearCookie("oauth_state", {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/api/auth",
		});

		const tokenData = await exchangeGoogleCode(code);
		const userInfoData = await fetchGoogleUserInfo(tokenData.access_token);
		const user = await findOrCreateGoogleUser(userInfoData);

		if (!user.is_active) {
			return res.redirect(`${frontendUrl}/login?error=account_deactivated`);
		}

		const refreshToken = generateRefreshToken(user.id, true);
		await updateRefreshToken(refreshToken, user.id);
		res.cookie("refreshToken", refreshToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/api/auth",
			maxAge: 30 * 24 * 60 * 60 * 1000,
		});
		return res.redirect(`${frontendUrl}/auth/callback`);
	} catch (err: unknown) {
		if (err instanceof AppError && err.code) {
			return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(err.code)}`);
		}
		if (err instanceof Error) {
			console.error(err.message);
		}
		return res.redirect(`${frontendUrl}/login?error=server_error`);
	}
}

export { googleOAuth, googleCallback };
