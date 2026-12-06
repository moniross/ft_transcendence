import type { Server } from "node:http";
import jwt from "jsonwebtoken";
import type { Socket } from "socket.io";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./prisma.js", async () => ({ prisma: (await import("../../test/fakes.js")).prisma }));
vi.mock("socket.io", async () => ({
	Server: (await import("../../test/fakes.js")).FakeIOServer,
}));

process.env.ACCESS_TOKEN_SECRET = "test-access-secret";

import { fakeIo, ids, prisma, resetFakeIo, resetPrisma } from "../../test/fakes.js";
import { authenticateSocketUser } from "../middleware/authMiddleware.js";
import * as socketConfig from "./socket.js";

const SECRET = process.env.ACCESS_TOKEN_SECRET;

const fakeSocket = (auth: Record<string, unknown> = {}) =>
	({
		handshake: { auth },
		data: {} as { userId?: string },
		join: vi.fn(),
		emit: vi.fn(),
		on: vi.fn(),
	}) as unknown as Socket & { join: ReturnType<typeof vi.fn> };

async function authenticate(auth: Record<string, unknown>) {
	const socket = fakeSocket(auth);
	const next = vi.fn();
	await authenticateSocketUser(socket, next);
	expect(next).toHaveBeenCalledTimes(1);
	const err = next.mock.calls[0][0] as (Error & { data?: { code?: string } }) | undefined;
	return { socket, code: err?.data?.code, err };
}

const tokenFor = (id: string, options: jwt.SignOptions = {}) =>
	jwt.sign({ id, role: "USER" }, SECRET, options);

beforeEach(() => {
	resetPrisma();
	resetFakeIo();
	vi.spyOn(console, "error").mockImplementation(() => {});
	vi.spyOn(console, "log").mockImplementation(() => {});
	prisma.users.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
		where.id === ids.user ? { id: ids.user, is_active: true, user_role: "USER" } : null,
	);
});

describe("socket auth middleware", () => {
	it("rejects a missing token with TOKEN_MISSING", async () => {
		expect((await authenticate({})).code).toBe("TOKEN_MISSING");
	});

	it("rejects a non-string token with TOKEN_MISSING", async () => {
		expect((await authenticate({ token: 42 })).code).toBe("TOKEN_MISSING");
	});

	it("rejects a forged token with TOKEN_INVALID", async () => {
		const forged = jwt.sign({ id: ids.user, role: "USER" }, "wrong-secret");
		expect((await authenticate({ token: forged })).code).toBe("TOKEN_INVALID");
	});

	it("rejects garbage with TOKEN_INVALID", async () => {
		expect((await authenticate({ token: "not.a.jwt" })).code).toBe("TOKEN_INVALID");
	});

	it("rejects an expired token with TOKEN_EXPIRED", async () => {
		const expired = tokenFor(ids.user, { expiresIn: -10 });
		expect((await authenticate({ token: expired })).code).toBe("TOKEN_EXPIRED");
	});

	it("rejects an inactive user with USER_INACTIVE", async () => {
		prisma.users.findUnique.mockResolvedValue({
			id: ids.user,
			is_active: false,
			user_role: "USER",
		});
		expect((await authenticate({ token: tokenFor(ids.user) })).code).toBe("USER_INACTIVE");
	});

	it("rejects a deleted user with AUTH_ERROR", async () => {
		expect((await authenticate({ token: tokenFor(ids.holderA) })).code).toBe("AUTH_ERROR");
	});

	it("accepts an active user and records who they are", async () => {
		const { socket, err } = await authenticate({ token: tokenFor(ids.user) });

		expect(err).toBeUndefined();
		expect(socket.data.userId).toBe(ids.user);
	});
});

describe("socket rooms", () => {
	beforeEach(() => {
		socketConfig.initSocket({} as Server);
	});

	it("registers the auth middleware", () => {
		expect(fakeIo.use).toHaveBeenCalledWith(authenticateSocketUser);
	});

	it("a connected socket joins only its own user room", async () => {
		const socket = fakeSocket();
		socket.data.userId = ids.user;

		await fakeIo.connectionHandler()(socket);

		expect(socket.join.mock.calls).toEqual([[`user:${ids.user}`]]);
		expect(socket.emit).toHaveBeenCalledWith("notification:sync", { unreadCount: 0 });
		expect(prisma.notifications.count).toHaveBeenCalledWith({
			where: { user_id: ids.user, is_read: false },
		});
	});

	it("emitToUser targets only that user's room", () => {
		socketConfig.emitToUser(ids.user, "notification:read-all");

		expect(fakeIo.emits).toEqual([
			{ rooms: [`user:${ids.user}`], event: "notification:read-all", payload: undefined },
		]);
	});

	it("F-2: disconnectUser drops every socket in that user's room", async () => {
		const { disconnectUser } = socketConfig as typeof socketConfig & {
			disconnectUser?: (userId: string) => unknown;
		};
		expect(disconnectUser).toBeTypeOf("function");

		await disconnectUser?.(ids.user);

		expect(fakeIo.disconnected).toEqual([`user:${ids.user}`]);
	});
});
