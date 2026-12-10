import axios from "axios";

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL ?? "",
	withCredentials: true,
});

let accessToken: string | null = null;

let refreshPromise: Promise<string> | null = null;

let onAuthFailure: (() => boolean) | null = null;

export const setApiToken = (token: string | null) => {
	accessToken = token;
};

export const setOnAuthFailure = (handler: (() => boolean) | null) => {
	onAuthFailure = handler;
};

api.interceptors.request.use((config) => {
	if (accessToken && !config.headers.Authorization) {
		config.headers.Authorization = `Bearer ${accessToken}`;
	}
	return config;
});

api.interceptors.response.use(
	(response) => {
		return response;
	},
	async (error) => {
		const originalRequest = error.config;
		const authEndpoint = [
			"/api/auth/login",
			"/api/auth/register",
			"/api/auth/refresh",
			"/api/auth/logout",
		];

		const isAuthEndpoint = authEndpoint.some((endpoint) =>
			originalRequest?.url?.includes(endpoint),
		);
		if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
			originalRequest._retry = true;

			try {
				if (!refreshPromise) {
					refreshPromise = axios
						.post<{ accessToken: string }>(
							`${import.meta.env.VITE_API_URL ?? ""}/api/auth/refresh`,
							{},
							{ withCredentials: true },
						)
						.then((response) => response.data.accessToken)
						.finally(() => {
							refreshPromise = null;
						});
				}

				const newAccessToken = await refreshPromise;
				setApiToken(newAccessToken);

				originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
				return api(originalRequest);
			} catch (refreshError) {
				setApiToken(null);
				const wasAuthenticated = onAuthFailure ? onAuthFailure() : false;
				const isDeactivated =
					axios.isAxiosError(refreshError) &&
					refreshError.response?.status === 403 &&
					refreshError.response?.data?.message?.toLowerCase().includes("deactivated");
				if (isDeactivated) {
					localStorage.removeItem("eventra_has_session");
					if (!window.location.pathname.startsWith("/login")) {
						window.location.href = "/login?error=account_deactivated";
					}
				} else if (wasAuthenticated) {
					const path = window.location.pathname;
					if (!path.startsWith("/login") && !path.startsWith("/register")) {
						window.location.href = "/login";
					}
				}
				return Promise.reject(refreshError);
			}
		}

		if (
			error.response?.status === 403 &&
			error.response?.data?.message?.toLowerCase().includes("deactivated")
		) {
			setApiToken(null);
			if (onAuthFailure) {
				onAuthFailure();
			}
			localStorage.removeItem("eventra_has_session");
			if (!window.location.pathname.startsWith("/login")) {
				window.location.href = "/login?error=account_deactivated";
			}
		}

		return Promise.reject(error);
	},
);

export default api;
