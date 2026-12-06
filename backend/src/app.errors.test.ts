import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./config/prisma.js", async () => ({
	prisma: (await import("../test/fakes.js")).prisma,
}));
vi.mock("./config/socket.js", async () => (await import("../test/fakes.js")).socketModule);

import { prisma, resetPrisma } from "../test/fakes.js";
import app from "./app.js";

beforeEach(() => {
	resetPrisma();
	vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("error responses", () => {
	it("F-15: GET /api/events?page=0 is a 400 with code VALIDATION_ERROR", async () => {
		const res = await request(app).get("/api/events").query({ page: "0" });

		expect(res.status).toBe(400);
		expect(res.body).toMatchObject({ status: "error", code: "VALIDATION_ERROR" });
		expect(prisma.events.paginate).not.toHaveBeenCalled();
	});

	it("F-16: a malformed JSON body gets a JSON 400 without a stack trace", async () => {
		const res = await request(app)
			.post("/api/auth/login")
			.set("Content-Type", "application/json")
			.send('{"email": "a@b.c", ');

		expect(res.status).toBe(400);
		expect(res.headers["content-type"]).toMatch(/application\/json/);
		expect(res.body).toMatchObject({ status: "error" });
		expect(res.text).not.toMatch(/<html|<pre|\bat .+\.(js|ts):\d+/i);
		expect(res.body).not.toHaveProperty("stack");
	});
});
