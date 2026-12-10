import { z } from "zod";

export const VALIDATION_LIMITS = {
	DISPLAY_NAME_MIN: 2,
	DISPLAY_NAME_MAX: 30,
	MAX_PRICE: 999999,
} as const;

export const uuidSchema = z.uuid();

export const paginationQuerySchema = z
	.object({
		page: z.coerce.number().int().min(1).max(1000).default(1),
		limit: z.coerce.number().int().min(1).max(100).default(10),
	})
	.strict();

export function stripBlankQueryParams(query: Record<string, unknown>): Record<string, unknown> {
	return Object.fromEntries(
		Object.entries(query).filter(
			([, value]) => typeof value !== "string" || value.trim() !== "",
		),
	);
}
