// Shared test doubles for the backend Vitest suites.
// Lives outside src/ so the TypeScript build never compiles it.
//
// Usage in a test file (paths are relative to the test file):
//   vi.mock("../config/prisma.js", async () => ({ prisma: (await import("../../test/fakes.js")).prisma }));
//   vi.mock("../config/socket.js", async () => (await import("../../test/fakes.js")).socketModule);
import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { vi, type Mock } from "vitest";

type AnyMock = Mock;

const MODEL_METHODS = [
	"findUnique",
	"findUniqueOrThrow",
	"findFirst",
	"findFirstOrThrow",
	"findMany",
	"create",
	"createMany",
	"createManyAndReturn",
	"update",
	"updateMany",
	"upsert",
	"delete",
	"deleteMany",
	"count",
	"aggregate",
	"paginate",
] as const;

type FakeModel = Record<(typeof MODEL_METHODS)[number], AnyMock>;

const makeModel = (): FakeModel =>
	Object.fromEntries(MODEL_METHODS.map((name) => [name, vi.fn()])) as FakeModel;

const MODELS = [
	"users",
	"events",
	"tickets",
	"notifications",
	"organizer_applications",
	"categories",
] as const;

export const prisma = {
	...(Object.fromEntries(MODELS.map((name) => [name, makeModel()])) as Record<
		(typeof MODELS)[number],
		FakeModel
	>),
	$transaction: vi.fn() as AnyMock,
	$queryRaw: vi.fn() as AnyMock,
};

type NotificationData = {
	user_id: string;
	event_id?: string | null;
	type?: string;
	payload?: unknown;
};

const toNotificationRow = (data: NotificationData) => ({
	id: randomUUID(),
	user_id: data.user_id,
	event_id: data.event_id ?? null,
	type: data.type ?? "announcement",
	payload: data.payload ?? null,
	is_read: false,
	read_at: null,
	created_at: new Date(),
	updated_at: null,
	events: null,
});

/** Clears every Prisma mock and installs neutral defaults. Call in beforeEach. */
export function resetPrisma(): void {
	for (const name of MODELS) {
		for (const method of MODEL_METHODS) {
			prisma[name][method].mockReset();
		}
		prisma[name].findMany.mockResolvedValue([]);
		prisma[name].count.mockResolvedValue(0);
		prisma[name].updateMany.mockResolvedValue({ count: 1 });
	}
	prisma.notifications.create.mockImplementation(async ({ data }: { data: NotificationData }) =>
		toNotificationRow(data),
	);
	prisma.notifications.createMany.mockImplementation(
		async ({ data }: { data: NotificationData[] }) => ({ count: data.length }),
	);
	prisma.notifications.createManyAndReturn.mockImplementation(
		async ({ data }: { data: NotificationData[] }) => data.map(toNotificationRow),
	);
	prisma.$transaction.mockReset();
	prisma.$transaction.mockImplementation(async (arg: unknown) =>
		typeof arg === "function" ? arg(prisma) : Promise.all(arg as Promise<unknown>[]),
	);
	prisma.$queryRaw.mockReset();
}

export interface SentNotification {
	userId: string;
	action: string | undefined;
	payload: Record<string, unknown>;
	eventId: string | null;
}

/** Every notification row the code under test tried to persist, in call order. */
export function sentNotifications(): SentNotification[] {
	const rows: NotificationData[] = [
		...prisma.notifications.create.mock.calls.map(([arg]) => arg.data),
		...prisma.notifications.createMany.mock.calls.flatMap(([arg]) => arg.data),
		...prisma.notifications.createManyAndReturn.mock.calls.flatMap(([arg]) => arg.data),
	];
	return rows.map((row) => {
		const payload = (row.payload ?? {}) as Record<string, unknown>;
		return {
			userId: row.user_id,
			action: payload.action as string | undefined,
			payload,
			eventId: row.event_id ?? null,
		};
	});
}

/** Sorted, de-duplicated recipients of one action. */
export function recipientsOf(action: string): string[] {
	return [
		...new Set(
			sentNotifications()
				.filter((n) => n.action === action)
				.map((n) => n.userId),
		),
	].sort();
}

/** Sorted, de-duplicated recipients of any notification. */
export function allRecipients(): string[] {
	return [...new Set(sentNotifications().map((n) => n.userId))].sort();
}

export function actionsFor(userId: string): string[] {
	return sentNotifications()
		.filter((n) => n.userId === userId)
		.map((n) => n.action ?? "");
}

/** Mocked replacement for src/config/socket.ts. */
export const socketModule = {
	initSocket: vi.fn(),
	getIo: vi.fn(),
	emitToUser: vi.fn(() => true),
	emitNotification: vi.fn(() => true),
	disconnectUser: vi.fn(),
};

export function resetSocket(): void {
	for (const fn of Object.values(socketModule)) {
		fn.mockClear();
	}
}

/**
 * In-memory stand-in for a socket.io Server, for tests that run the real
 * src/config/socket.ts. Mock the library with:
 *   vi.mock("socket.io", async () => ({ Server: (await import("../../test/fakes.js")).FakeIOServer }));
 */
export const fakeIo = {
	emits: [] as { rooms: string[]; event: string; payload: unknown }[],
	disconnected: [] as string[],
	use: vi.fn(),
	on: vi.fn(),
	to: vi.fn(),
	in: vi.fn(),
	sockets: {
		in: (rooms: string | string[]) => fakeIo.in(rooms),
		to: (rooms: string | string[]) => fakeIo.to(rooms),
	},
	/** The handler passed to io.on("connection", ...). */
	connectionHandler(): (socket: unknown) => Promise<void> {
		const call = fakeIo.on.mock.calls.find(([event]) => event === "connection");
		if (!call) {
			throw new Error("initSocket did not register a connection handler");
		}
		return call[1];
	},
};

const roomTarget = (rooms: string | string[]) => {
	const list = [rooms].flat();
	const target = {
		emit: (event: string, payload?: unknown) => {
			fakeIo.emits.push({ rooms: list, event, payload });
			return true;
		},
		disconnectSockets: () => {
			fakeIo.disconnected.push(...list);
		},
		to: (more: string | string[]) => roomTarget([...list, ...[more].flat()]),
		in: (more: string | string[]) => roomTarget([...list, ...[more].flat()]),
		fetchSockets: async () => [],
	};
	return target;
};

export function resetFakeIo(): void {
	fakeIo.emits.length = 0;
	fakeIo.disconnected.length = 0;
	fakeIo.use.mockReset();
	fakeIo.on.mockReset();
	fakeIo.to.mockReset().mockImplementation(roomTarget);
	fakeIo.in.mockReset().mockImplementation(roomTarget);
}

export class FakeIOServer {
	constructor() {
		return fakeIo as unknown as FakeIOServer;
	}
}

export const p2025 = () =>
	new Prisma.PrismaClientKnownRequestError("Record not found", {
		code: "P2025",
		clientVersion: "test",
	});

export const ids = {
	admin: "00000000-0000-4000-8000-00000000000a",
	otherAdmin: "00000000-0000-4000-8000-00000000000b",
	organizer: "00000000-0000-4000-8000-0000000000c1",
	user: "00000000-0000-4000-8000-0000000000d1",
	holderA: "00000000-0000-4000-8000-0000000000e1",
	holderB: "00000000-0000-4000-8000-0000000000e2",
	event: "00000000-0000-4000-8000-0000000000f1",
	ticket: "00000000-0000-4000-8000-0000000000a1",
	notification: "00000000-0000-4000-8000-0000000000b1",
} as const;

/** A full events row as Prisma would return it. */
export const eventRow = (overrides: Record<string, unknown> = {}) => ({
	id: ids.event,
	title: "Jazz Night",
	event_desc: "Live music",
	cover_path: null,
	start_date: new Date("2030-01-01T20:00:00Z"),
	end_date: new Date("2030-01-01T23:00:00Z"),
	event_location: "Rabat",
	event_capacity: null,
	remaining_tickets: null,
	price: "0",
	event_status: "approved",
	rejection_reason: null,
	organizer_id: ids.organizer,
	category_id: null,
	created_at: new Date("2029-01-01T00:00:00Z"),
	updated_at: null,
	categories: null,
	users: { id: ids.organizer, display_name: "Org", avatar_path: null, email: "o@x.io" },
	...overrides,
});

/** Ticket-holder rows in the shape the services select. */
export const holderRows = (...userIds: string[]) =>
	userIds.map((user_id) => ({ user_id, event_id: ids.event }));
