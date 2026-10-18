import z from "zod";

const ticketPurchaseForm = z.object({
	eventId: z.uuid().trim(),
	firstName: z.string().min(1).max(50).toLowerCase().trim(),
	lastName: z.string().min(1).max(50).toLowerCase().trim(),
	email: z.email().trim(),
	phoneNumber: z
		.string()
		.regex(/^(06|07)[\d]{8}$/)
		.trim()
		.optional(),
});

export { ticketPurchaseForm };
