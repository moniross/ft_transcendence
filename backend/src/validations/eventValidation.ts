import { z } from "zod";
import { uuidSchema, VALIDATION_LIMITS } from "./globalValidation.js";
import { uploadedImageUrlSchema } from "./imageValidation.js";

const eventCoverUrlSchema = uploadedImageUrlSchema("events");

export const EVENT_STATUS = [
	"draft",
	"pending",
	"approved",
	"published",
	"rejected",
	"suspended",
	"completed",
] as const;

const EVENT_SORTS = [
	"start_date:asc",
	"start_date:desc",
	"price:asc",
	"price:desc",
	"created_at:desc",
] as const;
export type EventSort = (typeof EVENT_SORTS)[number];

const ORGANIZER_EVENT_SORTS = ["created_at:desc", "start_date:asc", "start_date:desc"] as const;

export const eventQuerySchema = z
	.object({
		q: z.string().trim().max(255).optional(),
		categoryId: uuidSchema.optional(),
		location: z.string().trim().max(255).optional(),
		isFree: z
			.enum(["true", "false"])
			.transform((value) => value === "true")
			.optional(),
		minPrice: z.coerce
			.number()
			.min(0)
			.max(VALIDATION_LIMITS.MAX_PRICE, `Price cannot exceed ${VALIDATION_LIMITS.MAX_PRICE}`)
			.optional(),
		maxPrice: z.coerce
			.number()
			.min(0)
			.max(VALIDATION_LIMITS.MAX_PRICE, `Price cannot exceed ${VALIDATION_LIMITS.MAX_PRICE}`)
			.optional(),
		from: z.iso.datetime("Invalid date format").optional(),
		to: z.iso.datetime("Invalid date format").optional(),
		upcoming: z
			.enum(["true", "false"])
			.transform((value) => value === "true")
			.optional(),
		sort: z.enum(EVENT_SORTS).default("start_date:asc"),
		page: z.coerce.number().int().min(1).max(1000).default(1),
		limit: z.coerce.number().int().min(1).max(50).default(12),
	})
	.strict()
	.refine(
		(data) =>
			data.isFree ||
			data.minPrice === undefined ||
			data.maxPrice === undefined ||
			data.minPrice <= data.maxPrice,
		{ message: "minPrice cannot be greater than maxPrice" },
	)
	.refine(
		(data) =>
			data.from === undefined ||
			data.to === undefined ||
			new Date(data.from) <= new Date(data.to),
		{ message: "[from] cannot be after [to]" },
	);

export const organizerEventsQuerySchema = z
	.object({
		page: z.coerce.number().int().min(1).max(1000).optional(),
		limit: z.coerce.number().int().min(1).max(100).optional(),
		status: z.string().trim().toLowerCase().pipe(z.enum(EVENT_STATUS)).optional(),
		search: z.string().trim().max(255).optional(),
		sort: z.enum(ORGANIZER_EVENT_SORTS).default("created_at:desc"),
	})
	.strict();

export const MIN_PAID_PRICE_MAD = 10;

const hasAtMostTwoDecimals = (price: number) => Number(price.toFixed(2)) === price;

const priceSchema = z
	.number()
	.min(0, "Price cannot be negative")
	.max(VALIDATION_LIMITS.MAX_PRICE, `Price cannot exceed ${VALIDATION_LIMITS.MAX_PRICE}`)
	.refine((price) => price === 0 || price >= MIN_PAID_PRICE_MAD, {
		message: `Paid events must cost at least ${MIN_PAID_PRICE_MAD} MAD`,
	})
	.refine(hasAtMostTwoDecimals, {
		message: "Price can have at most 2 decimal places",
	});

const baseEventSchema = z.object({
	title: z
		.string()
		.trim()
		.min(3, "Title must be at least 3 characters")
		.max(255, "Title must be less than 255 characters"),

	eventDesc: z
		.string()
		.trim()
		.max(1000, "Description must be less than 1000 characters")
		.optional()
		.nullable(),

	coverPath: z
		.string()
		.trim()
		.max(255, "Cover path must be less than 255 characters")
		.refine((val) => !val || eventCoverUrlSchema.safeParse(val).success, {
			message: "Invalid image URL or upload path",
		})
		.optional()
		.nullable()
		.or(z.literal("")),

	startDate: z.iso.datetime("Invalid date format"),

	endDate: z.iso.datetime("Invalid date format"),

	eventLocation: z
		.string()
		.trim()
		.min(1, "Location is required")
		.max(255, "Location must be less than 255 characters"),

	eventCapacity: z
		.number()
		.int("Capacity must be an integer")
		.positive("Capacity must be greater than 0")
		.max(1000000, "Capacity must be at most 1,000,000")
		.optional()
		.nullable(),

	price: priceSchema,

	categoryId: z.uuid("Invalid category ID format").optional().nullable(),
});

export const createEventSchema = baseEventSchema
	.extend({
		price: priceSchema.default(0),
	})
	.refine((data) => new Date(data.startDate) > new Date(), {
		message: "Event start date must be in the future",
		path: ["startDate"],
	})
	.refine((data) => new Date(data.endDate) > new Date(), {
		message: "Event end date must be in the future",
		path: ["endDate"],
	})
	.refine((data) => new Date(data.endDate) > new Date(data.startDate), {
		message: "End date must be after start date",
	});

export const updateEventSchema = baseEventSchema.partial();
