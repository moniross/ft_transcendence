import type { TFunction } from "i18next";
import { z } from "zod";
import { uuidSchema } from "./globalValidation";

export const getCheckInSchema = (t: TFunction) =>
	z.object({
		ticketCode: z
			.string()
			.trim()
			.refine(
				(val) =>
					val.startsWith("tck_") &&
					val === val.toLowerCase() &&
					uuidSchema.safeParse(val.slice(4)).success,
				t("CheckIn.invalidCode"),
			),
	});
