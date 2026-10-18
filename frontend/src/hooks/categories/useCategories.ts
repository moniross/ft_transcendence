import { useEffect, useState } from "react";
import { fetchCategories } from "@/services/categoryService";
import { isAxiosError } from "axios";
import type { Category, ApiErrorResponse } from "@/types";

export const useCategories = () => {
	const [categories, setCategories] = useState<Category[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let active = true;

		const loadCategories = async () => {
			try {
				const data = await fetchCategories();

				if (active) setCategories(data);
			} catch (error) {
				if (!active) return;
				let message = "Failed to load categories.";
				if (isAxiosError<ApiErrorResponse>(error)) {
					message = error.response?.data?.message ?? message;
				}

				setError(message);
			}
			if (active) setLoading(false);
		};

		loadCategories();

		return () => {
			active = false;
		};
	}, []);

	return { categories, loading, error };
};

export default useCategories;
