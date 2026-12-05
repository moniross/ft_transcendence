import api from "./api";
import type { AdminOrganizerApplication } from "@/types";

export const fetchAdminOrganizerApplications = async (): Promise<AdminOrganizerApplication[]> => {
	const response = await api.get<{ status: "success"; data: AdminOrganizerApplication[] }>(
		"/api/admin/organizer-applications",
	);
	return response.data.data;
};

export const approveOrganizerApplication = async (
	id: string,
): Promise<AdminOrganizerApplication> => {
	const response = await api.patch<{ status: "success"; data: AdminOrganizerApplication }>(
		`/api/admin/organizer-applications/${id}/approve`,
	);
	return response.data.data;
};

export const rejectOrganizerApplication = async (
	id: string,
): Promise<AdminOrganizerApplication> => {
	const response = await api.patch<{ status: "success"; data: AdminOrganizerApplication }>(
		`/api/admin/organizer-applications/${id}/reject`,
	);
	return response.data.data;
};
