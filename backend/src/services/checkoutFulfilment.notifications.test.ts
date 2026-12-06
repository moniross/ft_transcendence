import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

const stripe = vi.hoisted(() => ({
	webhooks: { constructEvent: vi.fn() },
	checkout: { sessions: { retrieve: vi.fn(), expire: vi.fn() } },
}));
const cron = vi.hoisted(() => ({ schedule: vi.fn() }));

vi.mock("../config/prisma.js", async () => ({
	prisma: (await import("../../test/fakes.js")).prisma,
}));
vi.mock("../config/socket.js", async () => (await import("../../test/fakes.js")).socketModule);
vi.mock("../config/stripe.js", () => ({
	getStripe: () => stripe,
	isStripeConfigured: () => true,
	toMinorUnits: (amount: unknown) => Math.round(Number(amount) * 100),
}));
vi.mock("node-cron", () => ({ default: cron }));

import {
	allRecipients,
	ids,
	prisma,
	recipientsOf,
	resetPrisma,
	resetSocket,
	sentNotifications,
} from "../../test/fakes.js";
import { stripeWebhook } from "../controllers/stripeWebhookController.js";
import { initCheckoutSweepJob } from "../jobs/checkoutSweepJob.js";
import { activateTicketForSession } from "./checkoutFulfilmentService.js";

const SESSION_ID = "cs_test_123";

const paidSession = {
	id: SESSION_ID,
	status: "complete",
	payment_status: "paid",
	amount_total: 1000,
	currency: "mad",
	client_reference_id: ids.user,
	metadata: { userId: ids.user, eventId: ids.event, ticketId: ids.ticket },
};

const pendingTicket = {
	id: ids.ticket,
	user_id: ids.user,
	event_id: ids.event,
	status: "pending",
	stripe_session_id: SESSION_ID,
	amount_paid: "10.00",
	currency: "mad",
};

async function callWebhook(type: string, object: object) {
	stripe.webhooks.constructEvent.mockReturnValue({ type, data: { object } });
	const res = {
		statusCode: 200,
		body: undefined as unknown,
		status(code: number) {
			this.statusCode = code;
			return this;
		},
		json(body: unknown) {
			this.body = body;
			return this;
		},
	};
	await stripeWebhook(
		{ body: Buffer.from("{}"), headers: { "stripe-signature": "sig" } } as unknown as Request,
		res as unknown as Response,
	);
	return res;
}

async function runSweepOnce() {
	cron.schedule.mockClear();
	initCheckoutSweepJob();
	const tick = cron.schedule.mock.calls[0][1] as () => Promise<void>;
	await tick();
}

beforeEach(() => {
	resetPrisma();
	resetSocket();
	vi.spyOn(console, "error").mockImplementation(() => {});
	vi.spyOn(console, "log").mockImplementation(() => {});
	process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
	stripe.webhooks.constructEvent.mockReset();
	stripe.checkout.sessions.retrieve.mockReset().mockResolvedValue(paidSession);
	stripe.checkout.sessions.expire.mockReset();
	prisma.events.findUniqueOrThrow.mockResolvedValue({
		organizer_id: ids.organizer,
		remaining_tickets: null,
	});
	prisma.users.findMany.mockImplementation(async (args?: { where?: { user_role?: string } }) =>
		args?.where?.user_role === "ADMIN" ? [{ id: ids.admin }] : [],
	);
});

describe("paid checkout activation is idempotent", () => {
	it("webhook + poll + sweep yield one ticket_booked and one ticket_sold", async () => {
		// One shared row: only the first pending -> active transition wins.
		let status = "pending";
		prisma.tickets.findUnique.mockImplementation(async () => ({ ...pendingTicket, status }));
		prisma.tickets.findUniqueOrThrow.mockImplementation(async () => ({
			...pendingTicket,
			status,
		}));
		prisma.tickets.findMany.mockResolvedValue([
			{ id: ids.ticket, stripe_session_id: SESSION_ID },
		]);
		prisma.tickets.updateMany.mockImplementation(async () => {
			if (status !== "pending") {
				return { count: 0 };
			}
			status = "active";
			return { count: 1 };
		});

		await Promise.all([
			callWebhook("checkout.session.completed", paidSession),
			activateTicketForSession(SESSION_ID, ids.user),
			runSweepOnce(),
		]);
		await callWebhook("checkout.session.completed", paidSession);

		expect(status).toBe("active");
		expect(recipientsOf("ticket_booked")).toEqual([ids.user]);
		expect(recipientsOf("ticket_sold")).toEqual([ids.organizer]);
		expect(sentNotifications()).toHaveLength(2);
	});
});

describe("F-7: failed payments are not silent", () => {
	beforeEach(() => {
		prisma.tickets.findUnique.mockResolvedValue(pendingTicket);
		prisma.tickets.findUniqueOrThrow.mockResolvedValue(pendingTicket);
	});

	it("an expired checkout session notifies the user (checkout_expired)", async () => {
		const res = await callWebhook("checkout.session.expired", {
			...paidSession,
			status: "expired",
			payment_status: "unpaid",
		});

		expect(res.statusCode).toBe(200);
		expect(recipientsOf("checkout_expired")).toEqual([ids.user]);
	});

	it("a checkout released by the sweep notifies the user (checkout_expired)", async () => {
		prisma.tickets.findMany.mockResolvedValue([
			{ id: ids.ticket, stripe_session_id: SESSION_ID },
		]);
		stripe.checkout.sessions.retrieve.mockResolvedValue({
			...paidSession,
			status: "expired",
			payment_status: "unpaid",
		});

		await runSweepOnce();

		expect(prisma.tickets.updateMany).toHaveBeenCalled();
		expect(recipientsOf("checkout_expired")).toEqual([ids.user]);
	});

	it("a paid session with no matching ticket notifies the user and admins", async () => {
		prisma.tickets.findUnique.mockResolvedValue(null);

		const res = await callWebhook("checkout.session.completed", paidSession);

		expect(res.statusCode).toBe(200);
		expect(allRecipients()).toEqual(expect.arrayContaining([ids.user, ids.admin]));
	});
});
