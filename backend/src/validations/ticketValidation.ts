import z from "zod";
import { uuidSchema } from "./globalValidation.js";

const ticketQuerySchema = z
	.object({
		page: z.coerce.number().int().min(1).max(1000).default(1),
		limit: z.coerce.number().int().min(1).max(100).default(20),
	})
	.strict();

const ticketPurchaseForm = z.object({
	eventId: z.uuid().trim(),
	firstName: z.string().trim().min(1).max(50).toLowerCase(),
	lastName: z.string().trim().min(1).max(50).toLowerCase(),
	email: z.string().trim().max(255).pipe(z.email()),
	phoneNumber: z
		.string()
		.trim()
		.regex(/^(06|07)[\d]{8}$/)
		.optional(),
});

const ticketCheckInFormSchema = z.object({
	ticketCode: z
		.string()
		.trim()
		.refine(
			(val) =>
				val.startsWith("tck_") &&
				val === val.toLowerCase() &&
				uuidSchema.safeParse(val.slice(4)).success,
			"Invalid ticket code format",
		),
});

export { ticketPurchaseForm, ticketCheckInFormSchema, ticketQuerySchema };
