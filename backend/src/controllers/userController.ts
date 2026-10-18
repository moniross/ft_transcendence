import { fetchAllUsers, fetchUserById, fetchMeById } from "../services/userService.js";
import { uuidSchema } from "../validations/globalValidation.js";
import type { Request, Response } from "express";

async function getUsers(req: Request, res: Response): Promise<void> {
	try {
		const users = await fetchAllUsers();
		res.status(200).json({ status: "success", data: users });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function getUser(req: Request, res: Response): Promise<void | Response> {
	try {
		const parsed = uuidSchema.safeParse(req.params.id);
		if (!parsed.success) {
			return res.status(400).json({ status: "error", message: "Invalid user id" });
		}
		const user = await fetchUserById(parsed.data);
		if (!user) {
			return res.status(404).json({ status: "error", message: "user not found" });
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

async function getMe(req: Request, res: Response): Promise<void | Response> {
	try {
		if (!req.user) {
			return res.status(401).json({ status: "error", message: "Unauthorized" });
		}
		const user = await fetchMeById(req.user.id);
		if (!user) {
			return res.status(404).json({ status: "error", message: "user not found" });
		}
		res.status(200).json({ status: "success", data: user });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

export { getUsers, getUser, getMe };
