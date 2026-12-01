import { useQuery } from "@tanstack/react-query";

import { fetchMyTickets } from "@/services/ticketService";

export const useMyTickets = ({ page = 1, limit = 20 }: { page?: number; limit?: number } = {}) => {
	const { data, isPending, isError, refetch } = useQuery({
		queryKey: ["my-tickets", page, limit],
		queryFn: () => fetchMyTickets({ page, limit }),
	});

	const tickets = data?.tickets ?? [];
	const meta = data?.meta ?? { page, limit, totalPages: 0, totalItems: 0 };

	return { tickets, meta, loading: isPending, error: isError, refetch };
};

export default useMyTickets;
