import {
	findUserByEmail,
	createUser,
	updateRefreshToken,
	findUserByGoogleID,
	updateAvatar
} from "../services/authService.js";
import { generateRefreshToken } from "../utils/jwt.js";
import crypto from "crypto";

function googleOAuth(req, res) {
	try {
		 const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
		const state = crypto.randomBytes(32).toString('hex');
		res.cookie("oauth_state", state, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/api/auth",
			maxAge: 10 * 60 * 1000
		});
		const params = new URLSearchParams({
			client_id: process.env.GOOGLE_CLIENT_ID,
			redirect_uri: process.env.GOOGLE_CLIENT_REDIRECT_URI,
			response_type: "code",
			scope: "openid email profile",
			state: state,
			prompt: "select_account",
		});
		res.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`)
	}
	catch (err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

async function exchangeGoogleCode(code) {
	const response = await fetch("https://oauth2.googleapis.com/token", {
		method: "POST",
		headers: {
			"Content-Type": "application/x-www-form-urlencoded",
		},
		body: new URLSearchParams({
			code: code,
			client_id: process.env.GOOGLE_CLIENT_ID,
			client_secret: process.env.GOOGLE_CLIENT_SECRET,
			redirect_uri: process.env.GOOGLE_CLIENT_REDIRECT_URI,
			grant_type: "authorization_code",
		})
	})
	const tokenData = await response.json();
	if (!response.ok || tokenData.error) {
		console.error("Token exchange failed:", tokenData.error, tokenData.error_description);
		const err = new Error("Failed to exchange authorization code with Google");
		err.statusCode = 400;
		throw err;
	}
	return tokenData;
}

async function fetchGoogleUserInfo(accessToken) {
	const userInfo = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
		method: "GET",
		headers:{
			Authorization: `Bearer ${accessToken}`
		}
	});
	const userInfoData = await userInfo.json();
	if (!userInfo.ok || userInfoData.error) {
		console.error("UserInfo failed:", userInfoData.error);
		const err = new Error("Failed to fetch Google profile");
		err.statusCode = 400;
		throw err;
	}

	if (!userInfoData.email || userInfoData.email_verified == false) {
		const err = new Error("Your Google account email is not verified");
		err.statusCode = 400;
		throw err;
	}
	return userInfoData;
}

async function findOrCreateGoogleUser(userInfoData) {
	const { email, name, picture, sub } = userInfoData;
	let user;
	user = await findUserByGoogleID(sub);
	if(!user){
		user = await findUserByEmail(email);
	}
	if (!user) {
		user = await createUser(email, null, name, sub);
		if (picture) {
			user = await updateAvatar(picture, user.id);
		}
	}
	return user;
}

async function googleCallback(req, res) {
	try {
		if (req.query.error) {
			return res.status(400).json({
				status: "error",
				message: "Google authentication failed"
			});
		}

		const cookieState = req.cookies?.oauth_state;
		const { state, code } = req.query;
		if (!state || !cookieState || state !== cookieState) {
			return res.status(403).json({
				status: "error",
				message: "CSRF attack or expired session"
			});
		}
		if (!code) {
			return res.status(400).json({
				status: "error",
				message: "Missing authorization code"
			});
		}

		res.clearCookie("oauth_state", { path: "/api/auth" });

		const tokenData = await exchangeGoogleCode(code);
		const userInfoData = await fetchGoogleUserInfo(tokenData.access_token);
		const user = await findOrCreateGoogleUser(userInfoData);

		if (!user.is_active) {
			return res.status(403).json({
				status: "error",
				message: "Your account has been deactivated"
			});
		}

		const refreshToken = generateRefreshToken(user.id);
		await updateRefreshToken(refreshToken, user.id);
		res.cookie("refreshToken", refreshToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			path: "/api/auth",
			maxAge: 7 * 24 * 60 * 60 * 1000
		});

		// just to test google oauth in the backend
		return res.status(200).json({
			status: "success",
			message: "Google login successful",
			refreshToken: refreshToken,
			user: {
				id: user.id,
				email: user.email,
				display_name: user.display_name,
				user_role: user.user_role
			}
		});
		// real response
		// const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
		// return res.redirect(`${frontendUrl}/auth/callback`);
	}
	catch (err) {
		console.error(err.message);
		const statusCode = err.statusCode || 500;
		res.status(statusCode).json({ status: "error", message: err.message || "Internal server error" });
	}
}

export {
	googleOAuth,
	googleCallback
};