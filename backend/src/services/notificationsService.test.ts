import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../config/prisma.js", async () => ({
	prisma: (await import("../../test/fakes.js")).prisma,
}));
vi.mock("socket.io", async () => ({
	Server: (await import("../../test/fakes.js")).FakeIOServer,
}));

import {
	fakeIo,
	ids,
	prisma,
	resetFakeIo,
	resetPrisma,
	sentNotifications,
} from "../../test/fakes.js";
import { initSocket } from "../config/socket.js";
import { notifyAdmins, notifyEventChange } from "./notificationsService.js";
import type { Server } from "node:http";

const roomsReached = (event: string) =>
	[...new Set(fakeIo.emits.filter((e) => e.event === event).flatMap((e) => e.rooms))].sort();

describe("notifyEventChange", () => {
	beforeEach(() => {
		resetPrisma();
		resetFakeIo();
		initSocket({} as Server);
		vi.spyOn(console, "error").mockImplementation(() => {});
	});

	it("persists one row per distinct user", async () => {
		await notifyEventChange(
			[ids.holderA, ids.holderB, ids.holderA],
			{ action: "event_suspended", eventTitle: "Jazz Night" },
			ids.event,
		);

		const sent = sentNotifications();
		expect(sent.map((n) => n.userId).sort()).toEqual([ids.holderA, ids.holderB].sort());
		for (const n of sent) {
			expect(n.eventId).toBe(ids.event);
			expect(n.payload).toEqual({ action: "event_suspended", eventTitle: "Jazz Night" });
		}
	});

	it("emits notification:new to each user's own room", async () => {
		await notifyEventChange(
			[ids.holderA, ids.holderB, ids.holderA],
			{ action: "event_deleted", eventTitle: "Jazz Night" },
			null,
		);

		expect(roomsReached("notification:new")).toEqual(
			[`user:${ids.holderA}`, `user:${ids.holderB}`].sort(),
		);
	});

	it("persists and emits nothing when the payload fails the schema", async () => {
		await notifyEventChange(
			[ids.holderA],
			// @ts-expect-error deliberately invalid payload
			{ action: "event_rejected", rejectionReason: "no" },
			ids.event,
		);
		await notifyEventChange(
			[ids.holderA],
			// @ts-expect-error unknown action
			{ action: "not_an_action" },
			null,
		);

		expect(prisma.notifications.create).not.toHaveBeenCalled();
		expect(fakeIo.emits).toHaveLength(0);
	});

	it("does nothing for an empty recipient list", async () => {
		await notifyEventChange([], { action: "application_approved" }, null);

		expect(sentNotifications()).toHaveLength(0);
		expect(fakeIo.emits).toHaveLength(0);
	});
});

describe("notifyAdmins", () => {
	beforeEach(() => {
		resetPrisma();
		resetFakeIo();
		initSocket({} as Server);
	});

	it("notifies active admins except the excluded one", async () => {
		prisma.users.findMany.mockResolvedValue([{ id: ids.admin }, { id: ids.otherAdmin }]);

		await notifyAdmins({ action: "application_submitted" }, ids.admin);

		expect(prisma.users.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: expect.objectContaining({ user_role: "ADMIN", is_active: true }),
			}),
		);
		expect(sentNotifications().map((n) => n.userId)).toEqual([ids.otherAdmin]);
	});
});
