import type { ApiSuccessResponse, CheckoutSessionData, PurchasedTicket } from "@/types";
import type { CheckoutForm } from "@/validations/checkoutValidation";

import api from "./api";

const createCheckoutSession = async (
	payload: CheckoutForm & { eventId: string },
): Promise<CheckoutSessionData> => {
	const response = await api.post<ApiSuccessResponse<CheckoutSessionData>>(
		"/api/checkout",
		payload,
	);
	return response.data.data;
};

const fetchCheckoutTicket = async (sessionId: string): Promise<PurchasedTicket> => {
	const response = await api.get<ApiSuccessResponse<PurchasedTicket>>(
		`/api/checkout/${encodeURIComponent(sessionId)}`,
	);
	return response.data.data;
};

const cancelCheckoutSession = async (
	ticketId: string,
): Promise<{ released: boolean } | PurchasedTicket> => {
	const response = await api.post<ApiSuccessResponse<{ released: boolean } | PurchasedTicket>>(
		`/api/checkout/${encodeURIComponent(ticketId)}/cancel`,
	);
	return response.data.data;
};

const bookFreeTicket = async (
	payload: CheckoutForm & { eventId: string },
): Promise<PurchasedTicket> => {
	const response = await api.post<ApiSuccessResponse<PurchasedTicket>>(
		"/api/tickets/me",
		payload,
	);
	return response.data.data;
};

export { bookFreeTicket, cancelCheckoutSession, createCheckoutSession, fetchCheckoutTicket };
