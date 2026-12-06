import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../config/prisma.js", async () => ({
	prisma: (await import("../../test/fakes.js")).prisma,
}));
vi.mock("../config/socket.js", async () => (await import("../../test/fakes.js")).socketModule);
vi.mock("../utils/image.js", () => ({ removeImage: vi.fn() }));
vi.mock("../utils/pdf.js", () => ({ removePdf: vi.fn() }));

import {
	actionsFor,
	allRecipients,
	eventRow,
	holderRows,
	ids,
	p2025,
	prisma,
	recipientsOf,
	resetPrisma,
	resetSocket,
	sentNotifications,
	socketModule,
} from "../../test/fakes.js";
import {
	adminApproveEventById,
	adminDeleteById,
	adminDeleteUserById,
	adminRejectEventById,
	adminRestoreEventById,
	adminSuspendEventById,
	updateUserStatus,
} from "./adminService.js";

const sorted = (...values: string[]) => [...values].sort();

beforeEach(() => {
	resetPrisma();
	resetSocket();
	vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("F-1: admin status change notifies the target user", () => {
	beforeEach(() => {
		prisma.users.findUnique.mockResolvedValue({ id: ids.user, user_role: "USER" });
	});

	it("sends account_deactivated when an account is deactivated", async () => {
		prisma.users.update.mockResolvedValue({
			id: ids.user,
			is_active: false,
			user_role: "USER",
		});

		await updateUserStatus(ids.user, false);

		expect(recipientsOf("account_deactivated")).toEqual([ids.user]);
	});

	it("sends account_reactivated when an account is reactivated", async () => {
		prisma.users.update.mockResolvedValue({ id: ids.user, is_active: true, user_role: "USER" });

		await updateUserStatus(ids.user, true);

		expect(recipientsOf("account_reactivated")).toEqual([ids.user]);
	});
});

describe("F-2: deactivated and deleted users lose their live sockets", () => {
	it("disconnects the user's sockets on deactivation", async () => {
		prisma.users.update.mockResolvedValue({
			id: ids.user,
			is_active: false,
			user_role: "USER",
		});

		await updateUserStatus(ids.user, false);

		expect(socketModule.disconnectUser).toHaveBeenCalledWith(ids.user);
	});

	it("does not disconnect anyone on reactivation", async () => {
		prisma.users.update.mockResolvedValue({ id: ids.user, is_active: true, user_role: "USER" });

		await updateUserStatus(ids.user, true);

		expect(socketModule.disconnectUser).not.toHaveBeenCalled();
	});

	it("disconnects the user's sockets on deletion", async () => {
		prisma.users.findUnique.mockResolvedValue({
			id: ids.user,
			user_role: "USER",
			avatar_path: null,
			banner_path: null,
			events: [],
			organizer_applications: [],
			tickets: [],
		});
		prisma.users.delete.mockResolvedValue({ id: ids.user });

		await adminDeleteUserById(ids.user, ids.admin);

		expect(socketModule.disconnectUser).toHaveBeenCalledWith(ids.user);
	});

	it("leaves admins connected when the write is refused", async () => {
		prisma.users.update.mockRejectedValue(p2025());
		prisma.users.findUnique.mockResolvedValue({ user_role: "ADMIN" });

		await expect(updateUserStatus(ids.admin, false)).resolves.toBe("ADMIN_PROTECTED");

		expect(socketModule.disconnectUser).not.toHaveBeenCalled();
		expect(sentNotifications()).toHaveLength(0);
	});
});

describe("event moderation notifies the right people", () => {
	beforeEach(() => {
		prisma.events.findUnique.mockResolvedValue(eventRow());
		prisma.tickets.findMany.mockResolvedValue(holderRows(ids.holderA, ids.holderB));
	});

	it("approve notifies the organizer", async () => {
		prisma.events.update.mockResolvedValue(eventRow({ event_status: "approved" }));

		await adminApproveEventById(ids.event);

		expect(sentNotifications()).toEqual([
			expect.objectContaining({ userId: ids.organizer, action: "event_approved" }),
		]);
	});

	it("reject notifies the organizer with the reason", async () => {
		prisma.events.update.mockResolvedValue(eventRow({ event_status: "rejected" }));

		await adminRejectEventById(ids.event, "Missing venue details");

		expect(sentNotifications()).toEqual([
			expect.objectContaining({
				userId: ids.organizer,
				action: "event_rejected",
				payload: { action: "event_rejected", rejectionReason: "Missing venue details" },
			}),
		]);
	});

	it("suspend notifies the organizer and holders, not the acting admin", async () => {
		prisma.tickets.findMany.mockResolvedValue(holderRows(ids.holderA, ids.admin, ids.holderB));
		prisma.events.update.mockResolvedValue(eventRow({ event_status: "suspended" }));

		await adminSuspendEventById(ids.event, ids.admin);

		expect(recipientsOf("event_suspended")).toEqual(
			sorted(ids.organizer, ids.holderA, ids.holderB),
		);
		expect(actionsFor(ids.admin)).toEqual([]);
	});

	it("delete notifies the organizer and holders, not the acting admin", async () => {
		prisma.tickets.findMany.mockResolvedValue(holderRows(ids.holderA, ids.admin));
		prisma.events.delete.mockResolvedValue({ id: ids.event, cover_path: null });

		await adminDeleteById(ids.event, ids.admin);

		expect(recipientsOf("event_deleted")).toEqual(sorted(ids.organizer, ids.holderA));
	});

	it("deleting a user notifies holders of their events, not the actor", async () => {
		prisma.users.findUnique.mockResolvedValue({
			id: ids.organizer,
			user_role: "ORGANIZER",
			avatar_path: null,
			banner_path: null,
			events: [{ id: ids.event, title: "Jazz Night", cover_path: null }],
			organizer_applications: [],
			tickets: [],
		});
		prisma.tickets.findMany.mockResolvedValue(holderRows(ids.holderA, ids.admin));
		prisma.users.delete.mockResolvedValue({ id: ids.organizer });

		await adminDeleteUserById(ids.organizer, ids.admin);

		expect(recipientsOf("event_deleted")).toEqual([ids.holderA]);
	});
});

describe("no notification when the main write fails", () => {
	beforeEach(() => {
		prisma.events.findUnique.mockResolvedValue(eventRow());
		prisma.tickets.findMany.mockResolvedValue(holderRows(ids.holderA));
	});

	it.each([
		["approve", () => adminApproveEventById(ids.event)],
		["reject", () => adminRejectEventById(ids.event, "Missing venue details")],
		["suspend", () => adminSuspendEventById(ids.event, ids.admin)],
		["restore", () => adminRestoreEventById(ids.event, ids.admin)],
	])("%s: not-found / wrong state returns null and sends nothing", async (_, run) => {
		prisma.events.update.mockRejectedValue(p2025());

		await expect(run()).resolves.toBeNull();

		expect(allRecipients()).toEqual([]);
	});

	it("delete: a failing delete throws and sends nothing", async () => {
		prisma.events.delete.mockRejectedValue(new Error("db down"));

		await expect(adminDeleteById(ids.event, ids.admin)).rejects.toThrow("db down");

		expect(allRecipients()).toEqual([]);
	});

	it("user deletion: a failing delete sends nothing and keeps sockets", async () => {
		prisma.users.findUnique.mockResolvedValue({
			id: ids.organizer,
			user_role: "ORGANIZER",
			avatar_path: null,
			banner_path: null,
			events: [{ id: ids.event, title: "Jazz Night", cover_path: null }],
			organizer_applications: [],
			tickets: [],
		});
		prisma.users.delete.mockRejectedValue(new Error("db down"));

		await expect(adminDeleteUserById(ids.organizer, ids.admin)).rejects.toThrow("db down");

		expect(allRecipients()).toEqual([]);
		expect(socketModule.disconnectUser).not.toHaveBeenCalled();
	});
});
