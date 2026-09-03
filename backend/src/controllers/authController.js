import { z } from "zod";
import bcrypt from "bcrypt";
import { findUserByEmail, createUser, updateRefreshToken, removeRefreshToken, getUserByRefreshToken } from "../services/authService.js";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt.js";


const registerSchema = z.object({
	email: z.string()
	.trim()
	.toLowerCase()
	.email("Invalid email format"),
	password: z.string()
	.min(6, "Password must be at least 6 characters")
	.max(100, "Password is too long (max 100 characters)")
});

const loginSchema = z.object({
	email: z.string()
	.trim()
	.toLowerCase()
	.email("Invalid email format"),
	password: z.string()
	.min(6, "Invalid Password")
	.max(100, "Invalid Password)")
});

async function registerUser(req, res) {
	try {
		const parsed = registerSchema.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: parsed.error.issues[0].message });
		}
		const { email, password } = parsed.data;
		const existUser = await findUserByEmail(email);
		if (existUser) {
			return res.status(409).json({status: "error", message: "Email is already registred"});
		}
		const saltRounds = 10;
		const hashedPassword = await bcrypt.hash(password, saltRounds);
		const displayName = email.split("@")[0];
		const newUser = await createUser(email, hashedPassword, displayName);
		res.status(201).json({ status: "success", message: "User register successfully", data: newUser});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function loginUser(req, res) {
	try {
		const parsed = loginSchema.safeParse(req.body);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: parsed.error.issues[0].message });
		}
		const { email, password } = parsed.data;
		const user = await findUserByEmail(email);
		if (!user) {
			return res.status(401).json({ status: "error", message: "Invalid email or password"});
		}
		if (await bcrypt.compare(password, user.hashed_password)) {
			const accessToken = generateAccessToken(user.id, user.user_role);
			const refreshToken = generateRefreshToken(user.id);

			await updateRefreshToken(refreshToken, user.id);

			res.cookie("refreshToken", refreshToken, {
				httpOnly: true,
				secure: false,
				sameSite: "lax",
				path: "/api/auth",
				maxAge: 7 * 24 * 60 * 60 * 1000
			});
			return res.status(200).json({ accessToken });
		}
		res.status(401).json({ status: "error", message: "Invalid email or password"});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

async function logoutUser(req, res) {
	try {
		const refreshToken = req.cookies?.refreshToken;
		if (refreshToken) {
			await removeRefreshToken(refreshToken);
		}
		res.clearCookie("refreshToken", {
			httpOnly: true,
			secure: false,
			sameSite: "lax",
			path: "/api/auth"
		} );
		res.status(200).json({ status: "success", message: "Logged out successfully"});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

async function refreshToken(req, res) {
	try {
		const refreshToken = req.cookies?.refreshToken;
		if (!refreshToken) {
			return res.status(401).json({ status: "fail", message: "No refresh token provided" });
		}
		try {
			verifyRefreshToken(refreshToken);
		} catch (err) {
			return res.status(403).json({ status: "error", message: "Invalid or expired refresh token" });
		}
		const user = await getUserByRefreshToken(refreshToken);
		if (!user) {
			return res.status(403).json({ status: "error", message: "Session expired or revoked" });
		}
		const accessToken = generateAccessToken(user.id, user.role);
		res.status(200).json({ accessToken});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

export {registerUser, loginUser, logoutUser, refreshToken};