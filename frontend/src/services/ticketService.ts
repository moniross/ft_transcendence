import type {
	ApiSuccessResponse,
	OrganizerTicket,
	TicketPageMeta,
	UserTicket,
	UserTicketsPage,
} from "@/types";

import api from "./api";

type OrganizerTicketsResponse = ApiSuccessResponse<OrganizerTicket[]>;
type UserTicketsResponse = ApiSuccessResponse<UserTicket[]> & { meta: TicketPageMeta };

const fetchOrganizerTickets = async (): Promise<OrganizerTicket[]> => {
	const response = await api.get<OrganizerTicketsResponse>("/api/tickets/organizer");
	return response.data.data;
};

const fetchMyTickets = async (query?: {
	page?: number;
	limit?: number;
}): Promise<UserTicketsPage> => {
	const response = await api.get<UserTicketsResponse>("/api/tickets/me", { params: query });
	return { tickets: response.data.data, meta: response.data.meta };
};

const cancelMyTicket = async (id: string): Promise<OrganizerTicket> => {
	const response = await api.put<ApiSuccessResponse<OrganizerTicket>>(`/api/tickets/me/${id}`);
	return response.data.data;
};

const checkInTicket = async (ticketCode: string): Promise<OrganizerTicket> => {
	const response = await api.post<ApiSuccessResponse<OrganizerTicket>>(
		"/api/tickets/organizer/check-in",
		{
			ticketCode,
		},
	);
	return response.data.data;
};

export { cancelMyTicket, checkInTicket, fetchMyTickets, fetchOrganizerTickets };
