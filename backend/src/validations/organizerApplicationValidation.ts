import { z } from "zod";

export const createOrganizerApplicationSchema = z.object({
	reason: z
		.string()
		.trim()
		.min(1, "Reason is required")
		.max(1000, "Reason must be 1000 characters or fewer"),
});

export type CreateOrganizerApplicationInput = z.infer<typeof createOrganizerApplicationSchema>;
