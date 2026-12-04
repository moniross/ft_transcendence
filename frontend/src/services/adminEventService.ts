import api from "./api";
import type { AdminEventDetail, EventStatus } from "@/types";

export interface AdminEventsQuery {
	page?: number;
	limit?: number;
	status?: EventStatus;
	search?: string;
}

export interface AdminEventsResponse {
	status: "success";
	data: {
		events: AdminEventDetail[];
		pagination: {
			currentPage: number;
			limit: number;
			totalEvents: number;
			totalPages: number;
		};
	};
}

export const fetchAdminEvents = async (
	params: AdminEventsQuery = {},
): Promise<{ events: AdminEventDetail[]; totalPages: number; totalEvents: number }> => {
	const response = await api.get<AdminEventsResponse>("/api/admin/events", { params });
	return {
		events: response.data.data.events,
		totalPages: response.data.data.pagination.totalPages,
		totalEvents: response.data.data.pagination.totalEvents,
	};
};

export const approveAdminEvent = async (id: string): Promise<AdminEventDetail> => {
	const response = await api.patch<{ status: "success"; data: AdminEventDetail }>(
		`/api/admin/events/${id}/approve`,
	);
	return response.data.data;
};

export const rejectAdminEvent = async (id: string, reason: string): Promise<AdminEventDetail> => {
	const response = await api.patch<{ status: "success"; data: AdminEventDetail }>(
		`/api/admin/events/${id}/reject`,
		{ reason },
	);
	return response.data.data;
};

export const suspendAdminEvent = async (id: string): Promise<AdminEventDetail> => {
	const response = await api.patch<{ status: "success"; data: AdminEventDetail }>(
		`/api/admin/events/${id}/suspend`,
	);
	return response.data.data;
};

export const restoreAdminEvent = async (id: string): Promise<AdminEventDetail> => {
	const response = await api.patch<{ status: "success"; data: AdminEventDetail }>(
		`/api/admin/events/${id}/restore`,
	);
	return response.data.data;
};
