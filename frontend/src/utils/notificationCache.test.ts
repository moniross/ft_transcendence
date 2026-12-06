import { describe, expect, it } from "vitest";

import { makeData, makeNotification, makePage } from "@/test/notifications";

import {
	addNotification,
	findNotification,
	flattenNotifications,
	setAllNotificationsRead,
	setNotificationRead,
	setUnreadCount,
} from "./notificationCache";

describe("addNotification", () => {
	it("prepends to the first page and bumps the unread count on every page", () => {
		const old = makeNotification();
		const data = makeData(makePage([old], 3), makePage([], 3));
		const fresh = makeNotification();

		const next = addNotification(data, fresh);

		expect(next.pages[0].notifications.map((n) => n.id)).toEqual([fresh.id, old.id]);
		expect(next.pages.map((p) => p.unreadCount)).toEqual([4, 4]);
	});

	it("ignores a notification already in the cache", () => {
		const existing = makeNotification();
		const data = makeData(makePage([]), makePage([existing]));

		expect(addNotification(data, { ...existing })).toBe(data);
	});

	it("does not bump the count for an already-read notification", () => {
		const data = makeData(makePage([], 2));

		const next = addNotification(data, makeNotification({ is_read: true }));

		expect(next.pages[0].unreadCount).toBe(2);
	});

	it("leaves an empty cache untouched", () => {
		const data = makeData();

		expect(addNotification(data, makeNotification())).toBe(data);
	});
});

describe("setNotificationRead", () => {
	it("marks an unread notification read and decrements once", () => {
		const target = makeNotification();
		const data = makeData(makePage([target, makeNotification()], 2), makePage([], 2));

		const next = setNotificationRead(data, target.id, "2030-01-02T00:00:00.000Z");

		expect(findNotification(next, target.id)).toMatchObject({
			is_read: true,
			read_at: "2030-01-02T00:00:00.000Z",
		});
		expect(next.pages.map((p) => p.unreadCount)).toEqual([1, 1]);
	});

	it("does not decrement for a notification that was already read", () => {
		const target = makeNotification({ is_read: true, read_at: "2030-01-01T00:00:00.000Z" });
		const data = makeData(makePage([target], 1));

		const next = setNotificationRead(data, target.id, "2030-01-02T00:00:00.000Z");

		expect(next.pages[0].unreadCount).toBe(1);
	});

	it("returns the same data for an unknown id", () => {
		const data = makeData(makePage([makeNotification()]));

		expect(setNotificationRead(data, "missing", null)).toBe(data);
	});

	it("never goes below zero", () => {
		const target = makeNotification();
		const data = makeData(makePage([target], 0));

		expect(setNotificationRead(data, target.id, null).pages[0].unreadCount).toBe(0);
	});
});

describe("setAllNotificationsRead", () => {
	it("marks everything read and zeroes every page", () => {
		const data = makeData(
			makePage([makeNotification(), makeNotification()], 3),
			makePage([makeNotification()], 3),
		);

		const next = setAllNotificationsRead(data, "2030-01-02T00:00:00.000Z");

		expect(flattenNotifications(next).every((n) => n.is_read)).toBe(true);
		expect(
			flattenNotifications(next).every((n) => n.read_at === "2030-01-02T00:00:00.000Z"),
		).toBe(true);
		expect(next.pages.map((p) => p.unreadCount)).toEqual([0, 0]);
	});
});

describe("setUnreadCount", () => {
	it("sets the server count on every page", () => {
		const data = makeData(makePage([], 1), makePage([], 1));

		expect(setUnreadCount(data, 7).pages.map((p) => p.unreadCount)).toEqual([7, 7]);
	});
});

describe("flattenNotifications", () => {
	it("returns [] without data", () => {
		expect(flattenNotifications(undefined)).toEqual([]);
	});

	it("flattens pages in order and drops duplicates across pages", () => {
		const a = makeNotification();
		const b = makeNotification();
		const c = makeNotification();
		const data = makeData(makePage([a, b]), makePage([b, c]));

		expect(flattenNotifications(data).map((n) => n.id)).toEqual([a.id, b.id, c.id]);
	});
});
