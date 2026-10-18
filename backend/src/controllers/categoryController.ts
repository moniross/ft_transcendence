import { fetchAllCategories } from "../services/categoryService.js";
import type { Request, Response } from "express";

async function getCategories(req: Request, res: Response): Promise<void> {
	try {
		const categories = await fetchAllCategories();
		res.status(200).json({ status: "success", data: categories });
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		res.status(500).json({ status: "error", message: "internal server error" });
	}
}

export default getCategories;
