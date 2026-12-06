import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../config/prisma.js", async () => ({
	prisma: (await import("../../test/fakes.js")).prisma,
}));
vi.mock("../config/socket.js", async () => (await import("../../test/fakes.js")).socketModule);

import {
	actionsFor,
	ids,
	prisma,
	resetPrisma,
	resetSocket,
	sentNotifications,
} from "../../test/fakes.js";
import { updateTicketById } from "./ticketService.js";

const ticket = {
	id: ids.ticket,
	user_id: ids.user,
	event_id: ids.event,
	status: "cancelled",
	events: { title: "Jazz Night" },
};

beforeEach(() => {
	resetPrisma();
	resetSocket();
	vi.spyOn(console, "error").mockImplementation(() => {});
	prisma.tickets.findUniqueOrThrow.mockResolvedValue(ticket);
	prisma.events.findUniqueOrThrow.mockResolvedValue({
		event_capacity: null,
		organizer_id: ids.organizer,
	});
});

describe("ticket cancellation", () => {
	it("tells the attendee their ticket was cancelled", async () => {
		await updateTicketById(ids.ticket, ids.user, "cancelled");

		expect(actionsFor(ids.user)).toEqual(["ticket_cancelled"]);
	});

	it("F-6: gives the organizer a distinct, organizer-phrased action", async () => {
		await updateTicketById(ids.ticket, ids.user, "cancelled");

		expect(actionsFor(ids.organizer)).toEqual(["ticket_cancelled_by_attendee"]);
	});

	it("sends nothing when the ticket is no longer active", async () => {
		prisma.tickets.updateMany.mockResolvedValue({ count: 0 });

		await expect(updateTicketById(ids.ticket, ids.user, "cancelled")).rejects.toMatchObject({
			statusCode: 409,
		});

		expect(sentNotifications()).toEqual([]);
	});
});
