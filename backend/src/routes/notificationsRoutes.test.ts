import jwt from "jsonwebtoken";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../config/prisma.js", async () => ({
	prisma: (await import("../../test/fakes.js")).prisma,
}));
vi.mock("../config/socket.js", async () => (await import("../../test/fakes.js")).socketModule);

process.env.ACCESS_TOKEN_SECRET = "test-access-secret";

import { ids, prisma, resetPrisma, resetSocket, socketModule } from "../../test/fakes.js";
import app from "../app.js";

const OWNER = ids.user;
const INTRUDER = ids.holderA;

const bearer = (userId: string) =>
	`Bearer ${jwt.sign({ id: userId, role: "USER" }, process.env.ACCESS_TOKEN_SECRET as string)}`;

const storedNotification = {
	id: ids.notification,
	user_id: OWNER,
	event_id: null,
	type: "announcement",
	payload: { action: "application_approved" },
	is_read: true,
	read_at: new Date("2030-01-01T00:00:00Z"),
	created_at: new Date("2029-12-31T00:00:00Z"),
	updated_at: new Date("2030-01-01T00:00:00Z"),
	events: null,
};

const withCursor = vi.fn();

beforeEach(() => {
	resetPrisma();
	resetSocket();
	vi.spyOn(console, "error").mockImplementation(() => {});
	prisma.users.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) => ({
		id: where.id,
		is_active: true,
		user_role: "USER",
	}));
	// Row-level ownership is enforced by the query: only return the row to its owner.
	prisma.notifications.findFirst.mockImplementation(
		async ({ where }: { where: { id: string; user_id: string } }) =>
			where.id === storedNotification.id && where.user_id === storedNotification.user_id
				? storedNotification
				: null,
	);
	withCursor.mockReset().mockResolvedValue([[], { hasNextPage: false, endCursor: null }]);
	prisma.notifications.paginate.mockReturnValue({ withCursor });
});

describe("PATCH /api/notifications/:id", () => {
	it("marks the caller's own notification as read", async () => {
		const res = await request(app)
			.patch(`/api/notifications/${ids.notification}`)
			.set("Authorization", bearer(OWNER));

		expect(res.status).toBe(200);
		expect(res.body.data).toMatchObject({ id: ids.notification, is_read: true });
		expect(socketModule.emitToUser).toHaveBeenCalledWith(
			OWNER,
			"notification:read",
			expect.objectContaining({ id: ids.notification }),
		);
	});

	it("returns 404 for another user's notification and touches nothing of theirs", async () => {
		const res = await request(app)
			.patch(`/api/notifications/${ids.notification}`)
			.set("Authorization", bearer(INTRUDER));

		expect(res.status).toBe(404);
		expect(res.body.code).toBe("NOTIFICATION_NOT_FOUND");
		for (const [args] of prisma.notifications.updateMany.mock.calls) {
			expect(args.where.user_id).toBe(INTRUDER);
		}
		expect(socketModule.emitToUser).not.toHaveBeenCalledWith(
			OWNER,
			expect.anything(),
			expect.anything(),
		);
	});

	it("rejects a malformed id with 400 INVALID_NOTIFICATION_ID", async () => {
		const res = await request(app)
			.patch("/api/notifications/not-a-uuid")
			.set("Authorization", bearer(OWNER));

		expect(res.status).toBe(400);
		expect(res.body.code).toBe("INVALID_NOTIFICATION_ID");
	});

	it("requires authentication", async () => {
		const res = await request(app).patch(`/api/notifications/${ids.notification}`);

		expect(res.status).toBe(401);
	});
});

describe("GET /api/notifications", () => {
	const get = (query: Record<string, string>) =>
		request(app).get("/api/notifications").query(query).set("Authorization", bearer(OWNER));

	it.each([
		["limit=0", { limit: "0" }],
		["limit=101", { limit: "101" }],
		["limit=abc", { limit: "abc" }],
		["limit=1.5", { limit: "1.5" }],
		["cursor not a uuid", { cursor: "123" }],
		["unreadOnly=yes", { unreadOnly: "yes" }],
		["since not a datetime", { since: "yesterday" }],
	])("rejects %s with 400 VALIDATION_ERROR", async (_, query) => {
		const res = await get(query);

		expect(res.status).toBe(400);
		expect(res.body.code).toBe("VALIDATION_ERROR");
		expect(prisma.notifications.paginate).not.toHaveBeenCalled();
	});

	it("defaults to 20 items scoped to the caller", async () => {
		const res = await get({});

		expect(res.status).toBe(200);
		expect(res.body.data.pagination).toEqual({ limit: 20, hasMore: false, nextCursor: null });
		expect(prisma.notifications.paginate.mock.calls[0][0].where).toEqual({ user_id: OWNER });
		expect(withCursor).toHaveBeenCalledWith(expect.objectContaining({ limit: 20 }));
	});

	it("accepts limit bounds 1 and 100", async () => {
		expect((await get({ limit: "1" })).status).toBe(200);
		expect((await get({ limit: "100" })).status).toBe(200);
	});

	it("passes cursor, unreadOnly and since through to the query", async () => {
		const since = "2030-01-01T00:00:00.000Z";

		const res = await get({ cursor: ids.notification, unreadOnly: "true", since, limit: "5" });

		expect(res.status).toBe(200);
		expect(prisma.notifications.paginate.mock.calls[0][0].where).toEqual({
			user_id: OWNER,
			is_read: false,
			created_at: { gt: new Date(since) },
		});
		expect(withCursor).toHaveBeenCalledWith(
			expect.objectContaining({ limit: 5, after: ids.notification }),
		);
	});

	it("returns the next cursor when there are more pages", async () => {
		withCursor.mockResolvedValue([
			[storedNotification],
			{ hasNextPage: true, endCursor: "c2" },
		]);

		const res = await get({ limit: "1" });

		expect(res.body.data.pagination).toEqual({ limit: 1, hasMore: true, nextCursor: "c2" });
		expect(res.body.data.notifications).toHaveLength(1);
	});
});
