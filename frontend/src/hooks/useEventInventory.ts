import { useCallback, useEffect } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";

import {
	onEventInventory,
	subscribeToEvent,
	subscribeToSocketState,
	unsubscribeFromEvent,
	type EventInventoryPayload,
	type SocketState,
} from "@/services/socket";

const isRecord = (value: unknown): value is Record<string, unknown> =>
	!!value && typeof value === "object" && !Array.isArray(value);

const patchEvent = (value: unknown, eventId: string, remaining: number | null): unknown => {
	if (!isRecord(value) || !("remaining_tickets" in value)) {
		return value;
	}
	if (
		typeof value.id !== "string" ||
		value.id.toLowerCase() !== eventId ||
		value.remaining_tickets === remaining
	) {
		return value;
	}
	return { ...value, remaining_tickets: remaining };
};

const patchEvents = (value: unknown, eventId: string, remaining: number | null): unknown => {
	if (!Array.isArray(value)) {
		return value;
	}
	let changed = false;
	const next = value.map((item) => {
		const patched = patchEvent(item, eventId, remaining);
		changed = changed || patched !== item;
		return patched;
	});
	return changed ? next : value;
};

const patchPage = (value: unknown, eventId: string, remaining: number | null): unknown => {
	if (Array.isArray(value)) {
		return patchEvents(value, eventId, remaining);
	}
	if (!isRecord(value) || !Array.isArray(value.events)) {
		return value;
	}
	const events = patchEvents(value.events, eventId, remaining);
	return events === value.events ? value : { ...value, events };
};

const patchInventory = (old: unknown, eventId: string, remaining: number | null): unknown => {
	if (isRecord(old) && Array.isArray(old.pages)) {
		const original = old.pages as unknown[];
		const pages = original.map((page) => patchPage(page, eventId, remaining));
		const changed = pages.some((page, index) => page !== original[index]);
		return changed ? { ...old, pages } : old;
	}
	return patchPage(old, eventId, remaining);
};

const patchCaches = (queryClient: QueryClient, eventId: string, remaining: number | null) => {
	queryClient.setQueriesData({ queryKey: ["event"] }, (old: unknown) =>
		patchEvent(old, eventId, remaining),
	);
	queryClient.setQueriesData({ queryKey: ["events"] }, (old: unknown) =>
		patchInventory(old, eventId, remaining),
	);
};

const parsePayload = (payload: unknown, eventId: string): EventInventoryPayload | null => {
	if (!isRecord(payload)) {
		return null;
	}
	if (typeof payload.eventId !== "string" || payload.eventId.toLowerCase() !== eventId) {
		return null;
	}
	if (
		payload.remaining !== null &&
		(typeof payload.remaining !== "number" || !Number.isFinite(payload.remaining))
	) {
		return null;
	}
	return { eventId, remaining: payload.remaining as number | null };
};

const LIST_INVALIDATION_DEBOUNCE_MS = 50;

interface InventoryWindow {
	timer: number | null;
	activeCount: number;
	detachSocketState: (() => void) | null;
	socketState: SocketState | null;
}

const inventoryWindows = new WeakMap<QueryClient, InventoryWindow>();

const getInventoryWindow = (queryClient: QueryClient): InventoryWindow => {
	let inventoryWindow = inventoryWindows.get(queryClient);
	if (!inventoryWindow) {
		inventoryWindow = {
			timer: null,
			activeCount: 0,
			detachSocketState: null,
			socketState: null,
		};
		inventoryWindows.set(queryClient, inventoryWindow);
	}
	return inventoryWindow;
};

const flushEventLists = (queryClient: QueryClient) => {
	void queryClient.invalidateQueries({ queryKey: ["events"] });
};

const invalidateEventLists = (queryClient: QueryClient) => {
	const inventoryWindow = getInventoryWindow(queryClient);
	if (inventoryWindow.timer !== null) {
		window.clearTimeout(inventoryWindow.timer);
	}
	inventoryWindow.timer = window.setTimeout(() => {
		inventoryWindow.timer = null;
		flushEventLists(queryClient);
	}, LIST_INVALIDATION_DEBOUNCE_MS);
};

const cancelEventListInvalidation = (queryClient: QueryClient) => {
	const inventoryWindow = getInventoryWindow(queryClient);
	if (inventoryWindow.timer !== null) {
		window.clearTimeout(inventoryWindow.timer);
		inventoryWindow.timer = null;
	}
};

const flushPendingEventLists = (queryClient: QueryClient) => {
	if (getInventoryWindow(queryClient).timer === null) {
		return;
	}
	cancelEventListInvalidation(queryClient);
	flushEventLists(queryClient);
};

const attachSocketStateListener = (queryClient: QueryClient, inventoryWindow: InventoryWindow) => {
	if (inventoryWindow.detachSocketState) {
		return;
	}
	inventoryWindow.socketState = null;
	inventoryWindow.detachSocketState = subscribeToSocketState((state) => {
		const previous = inventoryWindow.socketState;
		inventoryWindow.socketState = state;
		if (previous !== null && previous !== "connected" && state === "connected") {
			flushPendingEventLists(queryClient);
		}
	});
};

const detachSocketStateListener = (inventoryWindow: InventoryWindow) => {
	inventoryWindow.detachSocketState?.();
	inventoryWindow.detachSocketState = null;
	inventoryWindow.socketState = null;
};

export const useEventInventory = (eventId: string | undefined | null, enabled = true): void => {
	const queryClient = useQueryClient();
	const key = eventId?.toLowerCase() ?? "";
	const onActive = useCallback(() => {
		if (!key) {
			return;
		}
		void queryClient.invalidateQueries({
			queryKey: ["event"],
			predicate: (query) => {
				const queryKey = query.queryKey as unknown[];
				return (
					queryKey.length > 1 &&
					typeof queryKey[1] === "string" &&
					queryKey[1].toLowerCase() === key
				);
			},
		});
		invalidateEventLists(queryClient);
	}, [key, queryClient]);

	useEffect(() => {
		if (!key || !enabled) {
			return;
		}
		const inventoryWindow = getInventoryWindow(queryClient);
		inventoryWindow.activeCount += 1;
		if (inventoryWindow.activeCount === 1) {
			attachSocketStateListener(queryClient, inventoryWindow);
		}

		const detach = onEventInventory((payload: unknown) => {
			const inventory = parsePayload(payload, key);
			if (!inventory) {
				return;
			}
			patchCaches(queryClient, key, inventory.remaining);
		});
		subscribeToEvent(key, onActive);

		return () => {
			detach();
			unsubscribeFromEvent(key, onActive);
			inventoryWindow.activeCount -= 1;
			if (inventoryWindow.activeCount === 0) {
				flushPendingEventLists(queryClient);
				detachSocketStateListener(inventoryWindow);
			}
		};
	}, [key, enabled, queryClient, onActive]);
};

export default useEventInventory;
