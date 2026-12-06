import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Handler = (...args: unknown[]) => void;

interface FakeClientSocket {
	auth: Record<string, unknown>;
	handlers: Map<string, Handler[]>;
	managerHandlers: Map<string, Handler[]>;
	connect: ReturnType<typeof vi.fn>;
	disconnect: ReturnType<typeof vi.fn>;
	on: (event: string, fn: Handler) => void;
	off: (event: string, fn: Handler) => void;
	io: { reconnection: ReturnType<typeof vi.fn>; on: (event: string, fn: Handler) => void };
}

const mocks = vi.hoisted(() => ({
	current: undefined as FakeClientSocket | undefined,
	refreshSession: vi.fn(),
	setApiToken: vi.fn(),
}));

vi.mock("socket.io-client", () => ({
	default: () => {
		const handlers = new Map<string, Handler[]>();
		const managerHandlers = new Map<string, Handler[]>();
		const add = (map: Map<string, Handler[]>) => (event: string, fn: Handler) => {
			map.set(event, [...(map.get(event) ?? []), fn]);
		};
		const socket: FakeClientSocket = {
			auth: {},
			handlers,
			managerHandlers,
			connect: vi.fn(),
			disconnect: vi.fn(),
			on: add(handlers),
			off: (event, fn) => {
				handlers.set(
					event,
					(handlers.get(event) ?? []).filter((h) => h !== fn),
				);
			},
			io: { reconnection: vi.fn(), on: add(managerHandlers) },
		};
		mocks.current = socket;
		return socket;
	},
}));
vi.mock("./api", () => ({ setApiToken: mocks.setApiToken }));
vi.mock("./authService", () => ({ refreshSession: mocks.refreshSession }));

type SocketModule = typeof import("./socket");

let mod: SocketModule;
let socket: FakeClientSocket;
let consoleError: ReturnType<typeof vi.spyOn>;

const fire = (event: string, ...args: unknown[]) =>
	(socket.handlers.get(event) ?? []).forEach((fn) => fn(...args));

const connectError = (message: string, code?: string) =>
	Object.assign(new Error(message), code ? { data: { code } } : {});

beforeEach(async () => {
	vi.resetModules();
	mocks.refreshSession.mockReset().mockResolvedValue({ accessToken: "fresh-token" });
	mocks.setApiToken.mockReset();
	consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
	mod = await import("./socket");
	socket = mocks.current as FakeClientSocket;
	mod.connectSocket("old-token");
});

afterEach(() => {
	mod.disconnectSocket();
	vi.restoreAllMocks();
});

describe("services/socket state machine", () => {
	it("connects with the given token", () => {
		expect(socket.auth).toEqual({ token: "old-token" });
		expect(socket.connect).toHaveBeenCalledTimes(1);
		expect(mod.getSocketState()).toBe("connecting");

		fire("connect");

		expect(mod.getSocketState()).toBe("connected");
	});

	it("TOKEN_EXPIRED refreshes once and reconnects with the new token", async () => {
		fire("connect_error", connectError("expired", "TOKEN_EXPIRED"));
		fire("connect_error", connectError("expired", "TOKEN_EXPIRED"));

		await vi.waitFor(() => expect(socket.connect).toHaveBeenCalledTimes(2));
		expect(mocks.refreshSession).toHaveBeenCalledTimes(1);
		expect(mocks.setApiToken).toHaveBeenCalledWith("fresh-token");
		expect(socket.auth).toEqual({ token: "fresh-token" });
		expect(mod.getSocketState()).toBe("connecting");
	});

	it("a second TOKEN_EXPIRED without a successful connect gives up", async () => {
		fire("connect_error", connectError("expired", "TOKEN_EXPIRED"));
		await vi.waitFor(() => expect(socket.connect).toHaveBeenCalledTimes(2));

		fire("connect_error", connectError("expired", "TOKEN_EXPIRED"));
		await Promise.resolve();

		expect(mocks.refreshSession).toHaveBeenCalledTimes(1);
		expect(mod.getSocketState()).toBe("failed");
	});

	it("a failed refresh ends in failed", async () => {
		mocks.refreshSession.mockRejectedValue(new Error("401"));

		fire("connect_error", connectError("expired", "TOKEN_EXPIRED"));

		await vi.waitFor(() => expect(mod.getSocketState()).toBe("failed"));
		expect(socket.connect).toHaveBeenCalledTimes(1);
	});

	it("USER_INACTIVE disables reconnection and fails without refreshing", () => {
		fire("connect_error", connectError("inactive", "USER_INACTIVE"));

		expect(socket.io.reconnection).toHaveBeenLastCalledWith(false);
		expect(mocks.refreshSession).not.toHaveBeenCalled();
		expect(mod.getSocketState()).toBe("failed");
	});

	it('"io server disconnect" ends in failed', () => {
		fire("connect");
		fire("disconnect", "io server disconnect");

		expect(mod.getSocketState()).toBe("failed");
	});

	it("a dropped transport goes to reconnecting", () => {
		fire("connect");
		fire("disconnect", "transport close");

		expect(mod.getSocketState()).toBe("reconnecting");
	});

	it("notifies state subscribers", () => {
		const seen: string[] = [];
		const unsubscribe = mod.subscribeToSocketState((state) => seen.push(state));

		fire("connect");
		unsubscribe();
		fire("disconnect", "transport close");

		expect(seen).toEqual(["connecting", "connected"]);
	});

	it("F-13: a transient connect_error does not log to console.error", () => {
		fire("connect_error", connectError("xhr poll error"));

		expect(consoleError).not.toHaveBeenCalled();
	});
});
