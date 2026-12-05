import type { ApiSuccessResponse, OrganizerApplication } from "@/types";
import { createUploadProgressHandler, type UploadProgressCallback } from "@/utils/uploadProgress";

import api from "./api";

export const fetchMyOrganizerApplication = async (): Promise<OrganizerApplication | null> => {
	const response = await api.get<ApiSuccessResponse<OrganizerApplication | null>>(
		"/api/users/organizer-applications/me",
	);
	return response.data.data;
};

export const submitOrganizerApplication = async (
	reason: string,
	file: File,
	onProgress?: UploadProgressCallback,
): Promise<OrganizerApplication> => {
	const formData = new FormData();
	formData.append("reason", reason);
	formData.append("document", file);

	const response = await api.post<ApiSuccessResponse<OrganizerApplication>>(
		"/api/users/organizer-applications",
		formData,
		{
			onUploadProgress: createUploadProgressHandler(onProgress),
		},
	);
	return response.data.data;
};

export const withdrawOrganizerApplication = async (id: string): Promise<void> => {
	await api.delete(`/api/users/organizer-applications/${id}`);
};
