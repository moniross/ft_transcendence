import { z } from "zod";
import bcrypt from "bcrypt";
import { findUserByEmail, createUser } from "../services/authService.js";

import { generateAccessToken, generateRefreshToken } from("../utils/jwt.js");

const registerSchema = z.object({
	email: z.string()
	.email("Invalid email format"),
	password: z.string()
	.min(6, "Password must be at least 6 characters")
	.max(100, "Password is too long (max 100 characters)")
});

const loginSchema = z.object({
	email: z.string()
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
		res.status(201).json({ status: "success", message: "User register successfly", data: newUser});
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

			// await authService.updateRefreshToken(user.id, refreshToken);

			res.cookie("refreshToken", refreshToken, {
				httpOnly: true,
				secure: false,
				sameSite: "lax",
				maxAge: 7 * 24 * 60 * 60 * 1000
			});
			return res.status(200).json({ accessToken });
		}
		res.status(401).json({ status: "error", message: "Invalid email or password"});
	}
	catch(err) {
		console.error(err.message);
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

export {registerUser, loginUser};