import type {
	ApiSuccessResponse,
	MeUser,
	Pagination,
	PreferencesInput,
	PublicUser,
	UpdatedAvatar,
	UpdatedBanner,
	UpdatedPreferences,
	UpdatedProfile,
	UsersQuery,
	UsersResponse,
} from "@/types";
import type { ProfileInput } from "@/validations/userValidation";
import { createUploadProgressHandler, type UploadProgressCallback } from "@/utils/uploadProgress";

import api from "./api";

type PaginatedUsersResponse = ApiSuccessResponse<PublicUser[]> & { meta?: Pagination };

const defaultMeta: Pagination = {
	page: 1,
	limit: 10,
	totalPages: 0,
	totalItems: 0,
};

export const fetchUsers = async (query: UsersQuery = {}): Promise<UsersResponse> => {
	const response = await api.get<PaginatedUsersResponse>("/api/users", {
		params: query,
	});
	return {
		users: response.data.data,
		meta: response.data.meta ?? defaultMeta,
	};
};

export const fetchUserById = async (id: string): Promise<PublicUser> => {
	const response = await api.get<ApiSuccessResponse<PublicUser>>(`/api/users/${id}`);
	return response.data.data;
};

export const fetchMyProfile = async (): Promise<MeUser> => {
	const response = await api.get<ApiSuccessResponse<MeUser>>("/api/users/me");
	return response.data.data;
};

export const updateMyProfile = async (data: ProfileInput): Promise<UpdatedProfile> => {
	const response = await api.put<ApiSuccessResponse<UpdatedProfile>>("/api/users/me", data);
	return response.data.data;
};

export const updateMyPreferences = async (data: PreferencesInput): Promise<UpdatedPreferences> => {
	const response = await api.put<ApiSuccessResponse<UpdatedPreferences>>(
		"/api/users/preferences",
		data,
	);
	return response.data.data;
};

export const updateMyAvatar = async (
	file: File,
	onProgress?: UploadProgressCallback,
): Promise<UpdatedAvatar> => {
	const formData = new FormData();
	formData.append("image", file);
	const response = await api.put<ApiSuccessResponse<UpdatedAvatar>>(
		"/api/users/avatar",
		formData,
		{
			onUploadProgress: createUploadProgressHandler(onProgress),
		},
	);
	return response.data.data;
};

export const removeMyAvatar = async (): Promise<UpdatedAvatar> => {
	const response = await api.delete<ApiSuccessResponse<UpdatedAvatar>>("/api/users/avatar");
	return response.data.data;
};

export const updateMyBanner = async (
	file: File,
	onProgress?: UploadProgressCallback,
): Promise<UpdatedBanner> => {
	const formData = new FormData();
	formData.append("image", file);
	const response = await api.put<ApiSuccessResponse<UpdatedBanner>>(
		"/api/users/banner",
		formData,
		{
			onUploadProgress: createUploadProgressHandler(onProgress),
		},
	);
	return response.data.data;
};

export const removeMyBanner = async (): Promise<UpdatedBanner> => {
	const response = await api.delete<ApiSuccessResponse<UpdatedBanner>>("/api/users/banner");
	return response.data.data;
};
