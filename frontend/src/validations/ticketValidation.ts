import { z } from "zod";

export const getCheckInSchema = (t: (key: string) => string) =>
	z.object({
		ticketCode: z
			.string()
			.trim()
			.regex(
				/^tck_[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
				t("CheckIn.invalidCode"),
			),
	});
