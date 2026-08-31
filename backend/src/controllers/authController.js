import { z } from "zod";
import bcrypt from "bcrypt";
import { findUserByEmail, createUser } from "../services/authService.js"

const registerSchema = z.object({
	email: z.string()
	.email("Invalid email format"),
	password: z.string()
	.min(6, "Password must be at least 6 characters")
	.max(100, "Password is too long (max 100 characters)")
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
export {registerUser};