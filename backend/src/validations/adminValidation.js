import { z } from "zod";

const ROLES = ["ADMIN", "ORGANIZER", "USER"];

export const querySchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(10),
	role: z.string().trim().toUpperCase().pipe(z.enum(ROLES)).optional(),
	search: z.string().trim().optional(),
});

export const roleSchema = z.object({
	role: z.string().trim().toUpperCase().pipe(z.enum(ROLES))
});

export const statusSchema = z.object({
	isActive: z.boolean()
});