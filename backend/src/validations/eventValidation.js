import {z} from "zod";

export const createEventSchema = z.object({
	title: z.string()
	.trim()
	.min(3, 'Title must be at least 3 characters')
	.max(255, 'Title must be less than 255 characters'),

	eventDesc: z.string()
	.trim()
	.max(1000, 'Description must be less than 1000 characters')
	.optional()
	.nullable(),

	coverImage: z.string()
	.url("Invalid image url")
	.optional()
	.nullable(),

	eventDate: z.string()
	.datetime("Invalid date format")
	.refine((date) => new Date(date) > new Date(), {
		message: "Event date must be in the future"
	}),

	eventLocation: z.string()
	.trim()
	.min(1, 'Location is required')
	.max(255, 'Location must be less than 255 characters'),

	eventCapacity: z.number()
	.int('Capacity must be an integer')
	.positive('Capacity must be greater than 0')
	.optional()
	.nullable(),

	price: z.number()
	.min(0, 'Price cannot be negative')
	.default(0),

	isPublished: z.boolean()
	.default(false),
	
	categoryId: z.string()
	.uuid('Invalid category ID format')
	.optional()
	.nullable()
});

export const updateEventSchema = createEventSchema.partial();