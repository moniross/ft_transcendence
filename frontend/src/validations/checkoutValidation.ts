import { z } from "zod";

export const checkoutFormSchema = z.object({
	firstName: z.string().trim().min(1).max(50),
	lastName: z.string().trim().min(1).max(50),
	email: z.email(),
	phoneNumber: z
		.union([
			z.literal(""),
			z
				.string()
				.trim()
				.regex(/^(06|07)\d{8}$/),
		])
		.optional(),
});

export type CheckoutForm = z.infer<typeof checkoutFormSchema>;
