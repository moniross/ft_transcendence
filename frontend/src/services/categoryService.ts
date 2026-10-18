import api from "./api";
import type { Category, ApiSuccessResponse } from "@/types";

type CategoriesResponse = ApiSuccessResponse<Category[]>;

export const fetchCategories = async (): Promise<Category[]> => {
	const response = await api.get<CategoriesResponse>("/api/categories");

	return response.data.data;
};
