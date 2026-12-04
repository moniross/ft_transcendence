import axios from "axios";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { cancelMyTicket } from "@/services/ticketService";
import type { UserTicketsPage } from "@/types";

export const useCancelTicket = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: cancelMyTicket,
		onSuccess: (ticket) => {
			queryClient.setQueriesData<UserTicketsPage>({ queryKey: ["my-tickets"] }, (oldData) => {
				if (!oldData) {
					return oldData;
				}

				return {
					...oldData,
					tickets: oldData.tickets.map((cachedTicket) =>
						cachedTicket.id === ticket.id
							? { ...cachedTicket, status: "cancelled", canCancel: false }
							: cachedTicket,
					),
				};
			});
		},
		onError: (error) => {
			if (
				axios.isAxiosError(error) &&
				(error.response?.status === 400 || error.response?.status === 409)
			) {
				queryClient.invalidateQueries({ queryKey: ["my-tickets"] });
			}
		},
	});
};

export default useCancelTicket;
