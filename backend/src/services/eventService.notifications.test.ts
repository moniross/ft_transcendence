import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../config/prisma.js", async () => ({
	prisma: (await import("../../test/fakes.js")).prisma,
}));
vi.mock("../config/socket.js", async () => (await import("../../test/fakes.js")).socketModule);
vi.mock("../utils/image.js", () => ({ removeImage: vi.fn() }));

import {
	actionsFor,
	eventRow,
	holderRows,
	ids,
	p2025,
	prisma,
	recipientsOf,
	resetPrisma,
	resetSocket,
	sentNotifications,
} from "../../test/fakes.js";
import { adminRestoreEventById } from "./adminService.js";
import {
	createEventRecord,
	deleteEventRecord,
	publishEventRecord,
	unpublishEventRecord,
	updateEventRecord,
} from "./eventService.js";

// The fixes are expected to add an actor argument to these services, the same way
// deleteEventRecord/unpublishEventRecord already take one.
type WithActor<F extends (...args: never[]) => unknown> = (
	...args: [...Parameters<F>, string]
) => ReturnType<F>;
const publishAs = publishEventRecord as unknown as WithActor<typeof publishEventRecord>;
const updateAs = updateEventRecord as unknown as WithActor<typeof updateEventRecord>;

const sorted = (...values: string[]) => [...values].sort();

beforeEach(() => {
	resetPrisma();
	resetSocket();
	vi.spyOn(console, "error").mockImplementation(() => {});
	prisma.events.findUnique.mockResolvedValue(eventRow());
	prisma.events.findUniqueOrThrow.mockResolvedValue(eventRow());
	prisma.tickets.findMany.mockResolvedValue(holderRows(ids.holderA, ids.holderB));
});

describe("F-3: event creation and publication are announced", () => {
	it("createEvent notifies the organizer with event_created", async () => {
		prisma.events.create.mockResolvedValue(eventRow({ event_status: "draft" }));

		await createEventRecord({
			title: "Jazz Night",
			startDate: new Date("2030-01-01T20:00:00Z"),
			endDate: new Date("2030-01-01T23:00:00Z"),
			eventLocation: "Rabat",
			eventCapacity: null,
			organizerId: ids.organizer,
		} as Parameters<typeof createEventRecord>[0]);

		expect(recipientsOf("event_created")).toEqual([ids.organizer]);
	});

	it("an admin publishing notifies the organizer and existing holders", async () => {
		prisma.events.update.mockResolvedValue(eventRow({ event_status: "published" }));

		await publishAs(ids.event, ids.admin);

		expect(recipientsOf("event_published")).toEqual(
			sorted(ids.organizer, ids.holderA, ids.holderB),
		);
	});

	it("the organizer publishing is not notified of their own action", async () => {
		prisma.events.update.mockResolvedValue(eventRow({ event_status: "published" }));

		await publishAs(ids.event, ids.organizer);

		expect(actionsFor(ids.organizer)).toEqual([]);
	});

	it("a refused publish sends nothing", async () => {
		prisma.events.update.mockRejectedValue(p2025());

		await expect(publishAs(ids.event, ids.admin)).resolves.toBeNull();

		expect(sentNotifications()).toEqual([]);
	});
});

describe("F-4: event edits reach the people who need them", () => {
	beforeEach(() => {
		prisma.events.update.mockImplementation(async ({ data }: { data: object }) =>
			eventRow(Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined))),
		);
	});

	it.each([
		["title", { title: "Jazz Night (new date soon)" }],
		["description", { eventDesc: "A completely different programme" }],
		["category", { categoryId: "00000000-0000-4000-8000-0000000000c9" }],
	])("changing the %s notifies holders", async (_, change) => {
		await updateAs(ids.event, change, ids.organizer);

		expect(recipientsOf("event_updated")).toEqual(sorted(ids.holderA, ids.holderB));
	});

	it("an admin edit of an organizer's event notifies the organizer", async () => {
		prisma.tickets.findMany.mockResolvedValue([]);

		await updateAs(ids.event, { eventLocation: "Casablanca" }, ids.admin);

		expect(recipientsOf("event_updated")).toEqual([ids.organizer]);
	});

	it("the organizer editing their own event is not notified", async () => {
		await updateAs(ids.event, { eventLocation: "Casablanca" }, ids.organizer);

		expect(recipientsOf("event_updated")).toEqual(sorted(ids.holderA, ids.holderB));
	});
});

describe("F-5: restore then publish informs holders", () => {
	it("holders learn the event is available again", async () => {
		prisma.events.update.mockImplementation(
			async ({ data }: { data: { event_status?: string } }) =>
				eventRow({ event_status: data.event_status ?? "approved" }),
		);

		await adminRestoreEventById(ids.event, ids.admin);
		const restoredTo = prisma.events.update.mock.calls[0][0].data.event_status;
		await publishAs(ids.event, ids.organizer);

		// Either restore makes the event visible again and says so, or it only
		// returns it to "approved" and the later publish tells holders.
		const expected = restoredTo === "published" ? "event_restored" : "event_published";
		expect(recipientsOf(expected)).toEqual(expect.arrayContaining([ids.holderA, ids.holderB]));
	});
});

describe("existing event notifications", () => {
	it("unpublish notifies holders and the organizer, not the actor", async () => {
		prisma.events.update.mockResolvedValue(eventRow({ event_status: "draft" }));

		await unpublishEventRecord(ids.event, ids.admin);

		expect(recipientsOf("event_unpublished")).toEqual(
			sorted(ids.organizer, ids.holderA, ids.holderB),
		);
	});

	it("delete notifies holders and the organizer, not the actor", async () => {
		prisma.tickets.findMany.mockResolvedValue(holderRows(ids.holderA, ids.organizer));
		prisma.events.delete.mockResolvedValue({ id: ids.event, cover_path: null });

		await deleteEventRecord(ids.event, ids.organizer);

		expect(recipientsOf("event_deleted")).toEqual([ids.holderA]);
	});

	it("a failed delete sends nothing", async () => {
		prisma.events.delete.mockRejectedValue(p2025());

		await expect(deleteEventRecord(ids.event, ids.organizer)).resolves.toBeNull();

		expect(sentNotifications()).toEqual([]);
	});
});
