import { useMutation, useQueryClient } from "@tanstack/react-query";

import { checkInTicket } from "@/services/ticketService";

export const useCheckInTicket = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: checkInTicket,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["organizer-tickets"] }),
	});
};

export default useCheckInTicket;
