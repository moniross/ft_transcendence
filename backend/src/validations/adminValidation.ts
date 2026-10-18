import { z } from "zod";

const ROLES = ["ADMIN", "ORGANIZER", "USER"] as const;

const EVENT_STATUS = [
	"draft",
	"pending",
	"approved",
	"published",
	"rejected",
	"suspended",
	"completed",
] as const;

export const UserQuerySchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(10),
	role: z.string().trim().toUpperCase().pipe(z.enum(ROLES)).optional(),
	search: z.string().trim().optional(),
});

export const roleSchema = z.object({
	role: z.string().trim().toUpperCase().pipe(z.enum(ROLES)),
});

export const statusSchema = z.object({
	isActive: z.boolean(),
});

export const EventQuerySchema = z.object({
	page: z.coerce.number().int().min(1).default(1),
	limit: z.coerce.number().int().min(1).max(100).default(10),
	status: z.string().trim().toLowerCase().pipe(z.enum(EVENT_STATUS)).optional(),
	search: z.string().trim().optional(),
});

export const rejectEventSchema = z.object({
	reason: z.string().trim().min(5).max(500),
});
