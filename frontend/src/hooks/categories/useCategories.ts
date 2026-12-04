import { useQuery } from "@tanstack/react-query";

import i18n from "@/i18n";
import { fetchCategories } from "@/services/categoryService";
import { getApiErrorMessage } from "@/utils/apiError";

export const useCategories = () => {
	const {
		data: categories = [],
		isPending: loading,
		error,
		refetch,
	} = useQuery({
		queryKey: ["categories"],
		queryFn: () => fetchCategories(),
	});

	return {
		categories,
		loading,
		error: error ? getApiErrorMessage(error, i18n.t("UseCategories.error")) : null,
		refetch,
	};
};

export default useCategories;
