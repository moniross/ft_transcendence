import io from "socket.io-client";

import type { NotificationDTO } from "@/types";

import { setApiToken } from "./api";
import { refreshSession } from "./authService";

export type SocketState = "idle" | "connecting" | "connected" | "failed" | "reconnecting";

type SocketStateListener = (state: SocketState) => void;

export interface NotificationEventHandlers {
	"notification:new": (payload: NotificationDTO) => void;
	"notification:sync": (payload: { unreadCount: number }) => void;
	"notification:read": (payload: { id: string; read_at: string | null }) => void;
	"notification:read-all": () => void;
}

const listeners = new Set<SocketStateListener>();
let sockState: SocketState = "idle";
let hasRefreshed = false;
let sessionGeneration = 0;
let refreshPromise: Promise<string | null> | null = null;
let onTokenRefreshed: ((token: string) => boolean) | null = null;

const setSocketState = (next: SocketState) => {
	if (next === sockState) {
		return;
	}
	sockState = next;
	listeners.forEach((listener) => listener(sockState));
};

const socket = io(import.meta.env.VITE_API_URL, {
	withCredentials: true,
	autoConnect: false,
});

const refreshAndReconnect = async (): Promise<string | null> => {
	if (refreshPromise) {
		return refreshPromise;
	}
	if (hasRefreshed) {
		setSocketState("failed");
		return null;
	}
	hasRefreshed = true;
	const generation = sessionGeneration;

	const request = refreshSession()
		.then(({ accessToken }) => accessToken)
		.catch((err: unknown) => {
			console.error("[socket] token refresh failed:", err);
			return null;
		});
	refreshPromise = request;
	const token = await request;
	if (refreshPromise === request) {
		refreshPromise = null;
	}
	if (generation !== sessionGeneration) {
		return null;
	}
	if (!token) {
		setSocketState("failed");
		return null;
	}

	if (onTokenRefreshed && !onTokenRefreshed(token)) {
		setSocketState("idle");
		return null;
	}
	setApiToken(token);
	socket.auth = { token };
	setSocketState("connecting");
	socket.connect();
	return token;
};

const connectSocket = (
	token: string,
	options?: { onTokenRefreshed?: (token: string) => boolean },
) => {
	if (sockState === "connected" || sockState === "connecting" || sockState === "reconnecting") {
		return;
	}

	sessionGeneration += 1;
	onTokenRefreshed = options?.onTokenRefreshed ?? null;
	socket.io.reconnection(true);
	hasRefreshed = false;
	socket.auth = { token };
	setSocketState("connecting");
	socket.connect();
};

const disconnectSocket = () => {
	sessionGeneration += 1;
	hasRefreshed = false;
	onTokenRefreshed = null;
	socket.disconnect();
	socket.auth = {};
	setSocketState("idle");
};

const getSocketState = () => sockState;

const subscribeToSocketState = (listener: SocketStateListener) => {
	listeners.add(listener);
	listener(sockState);
	return () => {
		listeners.delete(listener);
	};
};

const subscribeToNotificationEvents = (handlers: NotificationEventHandlers) => {
	socket.on("notification:new", handlers["notification:new"]);
	socket.on("notification:sync", handlers["notification:sync"]);
	socket.on("notification:read", handlers["notification:read"]);
	socket.on("notification:read-all", handlers["notification:read-all"]);
	return () => {
		socket.off("notification:new", handlers["notification:new"]);
		socket.off("notification:sync", handlers["notification:sync"]);
		socket.off("notification:read", handlers["notification:read"]);
		socket.off("notification:read-all", handlers["notification:read-all"]);
	};
};

socket.on("connect", () => {
	hasRefreshed = false;
	setSocketState("connected");
});

socket.on("connect_error", (err) => {
	const code = err.data?.code;
	if (code === "TOKEN_EXPIRED") {
		void refreshAndReconnect();
		return;
	}
	if (import.meta.env.DEV) {
		console.warn(`[socket] connect_error: ${err.message}, ${err.data}`);
	}
	if (["TOKEN_INVALID", "TOKEN_MISSING", "USER_INACTIVE", "AUTH_ERROR"].includes(code)) {
		socket.io.reconnection(false);
	}
	setSocketState("failed");
});

socket.on("disconnect", (reason) => {
	if (reason === "io server disconnect") {
		setSocketState("failed");
		return;
	}

	if (reason === "io client disconnect") {
		setSocketState("idle");
		return;
	}

	setSocketState("reconnecting");
});

socket.io.on("reconnect_attempt", () => {
	setSocketState("reconnecting");
});

socket.io.on("reconnect_failed", () => {
	setSocketState("failed");
});

export {
	connectSocket,
	disconnectSocket,
	getSocketState,
	subscribeToNotificationEvents,
	subscribeToSocketState,
};
