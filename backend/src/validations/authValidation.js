import { z } from "zod";

export const registerSchema = z.object({
	email: z.string()
	.trim()
	.toLowerCase()
	.email("Invalid email format"),
	password: z.string()
	.min(6, "Password must be at least 6 characters")
	.max(100, "Password is too long (max 100 characters)")
});

export const loginSchema = z.object({
	email: z.string()
	.trim()
	.toLowerCase()
	.email("Invalid email format"),
	password: z.string()
	.min(6, "Invalid Password")
	.max(100, "Invalid Password)")
});