import io from "socket.io-client";

import type { NotificationDTO } from "@/types";

import { setApiToken } from "./api";
import { refreshSession } from "./authService";

export type SocketState = "idle" | "connecting" | "connected" | "failed" | "reconnecting";

export interface AdminRefreshPayload {
	scope: "events" | "applications" | "users";
}

type SocketStateListener = (state: SocketState) => void;

export interface NotificationEventHandlers {
	"notification:new": (payload: NotificationDTO) => void;
	"notification:sync": (payload: { unreadCount: number }) => void;
	"notification:read": (payload: { id: string; read_at: string | null }) => void;
	"notification:read-all": () => void;
}

export interface EventInventoryPayload {
	eventId: string;
	remaining: number | null;
}

interface SubscribeAck {
	ok: boolean;
	error?: string;
}

type RoomActiveHandler = () => void;

interface EventRoom {
	count: number;
	activeHandlers: Map<RoomActiveHandler, number>;
	generation: number;
	active: boolean;
}

const PERMANENT_SUBSCRIBE_ERRORS = new Set(["Event is not available", "Invalid event id"]);
const AUTH_ERROR_CODES = new Set(["TOKEN_INVALID", "TOKEN_MISSING", "USER_INACTIVE", "AUTH_ERROR"]);
const NOTIFICATION_EVENTS = [
	"notification:new",
	"notification:sync",
	"notification:read",
	"notification:read-all",
] as const;

const listeners = new Set<SocketStateListener>();
let sockState: SocketState = "idle";
let hasRefreshed = false;
let sessionGeneration = 0;
let refreshPromise: Promise<string | null> | null = null;
let onTokenRefreshed: ((token: string) => boolean) | null = null;
let latestToken: string | null = null;
const activeEventRooms = new Map<string, EventRoom>();

const setSocketState = (next: SocketState) => {
	if (next === sockState) {
		return;
	}
	sockState = next;
	listeners.forEach((listener) => listener(sockState));
};

const roomKey = (eventId: string) => eventId.toLowerCase();

const resetActiveEventRooms = () => {
	activeEventRooms.forEach((room) => {
		room.active = false;
	});
};

const subscribe = (eventId: string) => {
	const room = activeEventRooms.get(eventId);
	if (!room) {
		return;
	}
	const generation = ++room.generation;
	socket.emit("event:subscribe", { eventId }, (response: SubscribeAck) => {
		if (!response || activeEventRooms.get(eventId) !== room || room.generation !== generation) {
			return;
		}
		if (response.ok !== true) {
			if (response.error && PERMANENT_SUBSCRIBE_ERRORS.has(response.error)) {
				activeEventRooms.delete(eventId);
			}
			return;
		}
		room.active = true;
		room.activeHandlers.forEach((_refs, handler) => handler());
	});
};

const subscribeToEvent = (eventId: string, onActive?: RoomActiveHandler) => {
	const key = roomKey(eventId);
	let room = activeEventRooms.get(key);
	if (!room) {
		room = { count: 0, activeHandlers: new Map(), generation: 0, active: false };
		activeEventRooms.set(key, room);
		if (socket.connected) {
			subscribe(key);
		}
	}
	room.count += 1;
	if (onActive) {
		const refs = room.activeHandlers.get(onActive) ?? 0;
		room.activeHandlers.set(onActive, refs + 1);
		if (refs === 0 && room.active) {
			onActive();
		}
	}
};

const unsubscribeFromEvent = (eventId: string, onActive?: RoomActiveHandler) => {
	const key = roomKey(eventId);
	const room = activeEventRooms.get(key);
	if (!room) {
		return;
	}
	if (!onActive) {
		room.count -= 1;
	} else {
		const refs = room.activeHandlers.get(onActive) ?? 0;
		if (refs === 1) {
			room.activeHandlers.delete(onActive);
			room.count -= 1;
		} else if (refs > 1) {
			room.activeHandlers.set(onActive, refs - 1);
			room.count -= 1;
		}
	}
	if (room.count > 0) {
		return;
	}
	activeEventRooms.delete(key);
	if (socket.connected) {
		socket.emit("event:unsubscribe", { eventId: key });
	}
};

const listen = <T>(event: string, handler: (payload: T) => void) => {
	socket.on(event, handler);
	return () => {
		socket.off(event, handler);
	};
};

const onEventInventory = (handler: (payload: EventInventoryPayload) => void) =>
	listen("event:inventory", handler);

const onAdminRefresh = (handler: (payload: AdminRefreshPayload) => void) =>
	listen("admin:refresh", handler);

const socket = io(import.meta.env.VITE_API_URL, {
	withCredentials: true,
	autoConnect: false,
});

socket.auth = (callback: (data: object) => void) => {
	callback({ token: latestToken });
};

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
			if (import.meta.env.DEV) {
				console.error("[socket] token refresh failed:", err);
			}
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
	latestToken = token;
	setSocketState("connecting");
	socket.connect();
	return token;
};

const connectSocket = (
	token: string,
	options?: { onTokenRefreshed?: (token: string) => boolean },
) => {
	latestToken = token;
	if (sockState === "connected" || sockState === "connecting" || sockState === "reconnecting") {
		return;
	}

	sessionGeneration += 1;
	onTokenRefreshed = options?.onTokenRefreshed ?? null;
	socket.io.reconnection(true);
	hasRefreshed = false;
	setSocketState("connecting");
	socket.connect();
};

const disconnectSocket = () => {
	sessionGeneration += 1;
	hasRefreshed = false;
	onTokenRefreshed = null;
	latestToken = null;
	resetActiveEventRooms();
	socket.disconnect();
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
	for (const event of NOTIFICATION_EVENTS) {
		socket.on(event, handlers[event]);
	}
	return () => {
		for (const event of NOTIFICATION_EVENTS) {
			socket.off(event, handlers[event]);
		}
	};
};

socket.on("connect", () => {
	hasRefreshed = false;
	setSocketState("connected");
	activeEventRooms.forEach((_room, eventId) => {
		subscribe(eventId);
	});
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
	if (AUTH_ERROR_CODES.has(code)) {
		socket.io.reconnection(false);
	}
	setSocketState("failed");
});

socket.on("disconnect", (reason) => {
	resetActiveEventRooms();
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
	onAdminRefresh,
	onEventInventory,
	subscribeToEvent,
	subscribeToNotificationEvents,
	subscribeToSocketState,
	unsubscribeFromEvent,
};
