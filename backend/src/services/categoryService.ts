import { prisma } from "../config/prisma.js";
import type { Category } from "../types/category.types.js";

export async function fetchAllCategories(): Promise<Category[]> {
	const categories = await prisma.categories.findMany({
		select: {
			id: true,
			categorie_name: true,
			categorie_desc: true,
		},
		orderBy: {
			categorie_name: "asc",
		},
	});
	return categories;
}
