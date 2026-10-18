interface ApiSuccessResponse<T> {
	status: "success";
	data: T;
}

interface ApiErrorResponse {
	status: "error" | "fail";
	message: string;
}

export type { ApiSuccessResponse, ApiErrorResponse };
