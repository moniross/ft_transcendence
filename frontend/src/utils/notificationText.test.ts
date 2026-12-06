/// <reference types="node" />
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import i18n from "@/i18n";
import ar from "@/i18n/locales/ar.json";
import en from "@/i18n/locales/en.json";
import fr from "@/i18n/locales/fr.json";
import { makeNotification, samplePayload, schemaActions } from "@/test/notifications";

import { getNotificationText } from "./notificationText";

const LOCALES = { en, fr, ar } as const;
const LANGS = Object.keys(LOCALES) as (keyof typeof LOCALES)[];
const TITLE = "Zebra Gala";

// The backend schema is the source of truth for which actions can be emitted.
// Resolved from the working directory: the frontend package (npm test) or the repo root.
const BACKEND_SCHEMA = ["../backend", "backend"]
	.map((dir) => resolve(process.cwd(), dir, "src/validations/notificationValidation.ts"))
	.find((file) => existsSync(file));
const backendSchemaSource = BACKEND_SCHEMA ? readFileSync(BACKEND_SCHEMA, "utf8") : "";
const backendActions = [
	...backendSchemaSource.matchAll(/action:\s*z\.literal\("([a-z_]+)"\)/g),
].map((match) => match[1]);
const allActions = [...new Set([...schemaActions(), ...backendActions])].sort();

const render = (lang: string, action: string, withTitle: boolean) =>
	getNotificationText(
		makeNotification({
			payload: samplePayload(action, withTitle ? TITLE : undefined),
			event: withTitle ? { id: "e-1", title: TITLE } : null,
			event_id: withTitle ? "e-1" : null,
		}),
		i18n.getFixedT(lang),
	);

describe("getNotificationText", () => {
	it("reads the backend schema", () => {
		expect(backendActions.length).toBeGreaterThan(10);
	});

	describe.each(LANGS)("%s", (lang) => {
		const generic = LOCALES[lang].Notifications.generic;

		it.each(
			allActions.flatMap((action) => [[action, true] as const, [action, false] as const]),
		)("%s (title: %s) has its own complete text", (action, withTitle) => {
			const text = render(lang, action, withTitle);

			expect(text).not.toBe(generic);
			expect(text).not.toMatch(/^Notifications\./);
			expect(text).not.toContain("{{");
			expect(text.trim()).not.toBe("");
		});

		it.each(allActions.filter((a) => /^(event|ticket)_/.test(a)))(
			"%s names the event when a title is known",
			(action) => {
				expect(render(lang, action, true)).toContain(TITLE);
			},
		);

		it("falls back to the generic text for an unknown action", () => {
			expect(render(lang, "definitely_not_an_action", true)).toBe(generic);
		});

		it("falls back to the generic text without a payload", () => {
			expect(
				getNotificationText(makeNotification({ payload: null }), i18n.getFixedT(lang)),
			).toBe(generic);
		});
	});
});

const flatKeys = (value: unknown, prefix = ""): string[] =>
	value && typeof value === "object"
		? Object.entries(value).flatMap(([key, child]) =>
				flatKeys(child, prefix ? `${prefix}.${key}` : key),
			)
		: [prefix];

describe("locale and action parity", () => {
	it.each(["actions", "roles"] as const)(
		"Notifications.%s has the same keys in en, fr and ar",
		(section) => {
			const [base, ...others] = LANGS.map((lang) =>
				flatKeys(LOCALES[lang].Notifications[section]).sort(),
			);
			for (const keys of others) {
				expect(keys).toEqual(base);
			}
		},
	);

	it("the frontend payload schema accepts exactly the backend actions", () => {
		expect([...schemaActions()].sort()).toEqual([...backendActions].sort());
	});
});
