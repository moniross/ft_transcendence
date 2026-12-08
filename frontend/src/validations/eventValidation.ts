import type { TFunction } from "i18next";
import { z } from "zod";
import { VALIDATION_LIMITS } from "./limits";

export const MIN_PAID_PRICE_MAD = 10;

const hasAtMostTwoDecimals = (price: number) => Number(price.toFixed(2)) === price;

const getEventFormSchema = (t: TFunction) =>
	z
		.object({
			title: z
				.string()
				.trim()
				.min(1, t("EventForm.validation.titleRequired"))
				.min(3, t("EventForm.validation.titleMin"))
				.max(255, t("EventForm.validation.titleMax")),

			categoryId: z.string().trim().min(1, t("EventForm.validation.categoryRequired")),

			eventDesc: z
				.string()
				.trim()
				.max(1000, t("EventForm.validation.descriptionMax"))
				.optional()
				.nullable()
				.or(z.literal("")),

			coverPath: z
				.string()
				.trim()
				.refine((val) => !val || val.startsWith("/api/uploads/events/"), {
					message: t("EventForm.validation.invalidImage"),
				})
				.optional()
				.nullable()
				.or(z.literal("")),

			startDate: z
				.string()
				.min(1, t("EventForm.validation.startRequired"))
				.refine((val) => !val || !isNaN(new Date(val).getTime()), {
					message: t("EventForm.validation.invalidDate"),
				}),

			endDate: z
				.string()
				.min(1, t("EventForm.validation.endRequired"))
				.refine((val) => !val || !isNaN(new Date(val).getTime()), {
					message: t("EventForm.validation.invalidDate"),
				}),

			eventLocation: z
				.string()
				.trim()
				.min(1, t("EventForm.validation.locationRequired"))
				.max(255, t("EventForm.validation.locationMax")),

			eventCapacity: z
				.number()
				.int(t("EventForm.validation.capacityInteger"))
				.positive(t("EventForm.validation.capacityPositive"))
				.max(1000000, t("EventForm.validation.capacityMax"))
				.optional()
				.nullable(),

			price: z
				.number(t("EventForm.validation.priceNumber"))
				.min(0, t("EventForm.validation.priceNegative"))
				.max(VALIDATION_LIMITS.MAX_PRICE, t("EventForm.validation.priceMax"))
				.refine(
					(price) => price === 0 || price >= MIN_PAID_PRICE_MAD,
					t("EventForm.validation.priceMinimum", { min: MIN_PAID_PRICE_MAD }),
				)
				.refine(hasAtMostTwoDecimals, t("EventForm.validation.priceDecimals"))
				.default(0),
		})
		.refine(
			(data) => {
				if (!data.startDate || !data.endDate) {
					return true;
				}
				const start = new Date(data.startDate).getTime();
				const end = new Date(data.endDate).getTime();
				if (isNaN(start) || isNaN(end)) {
					return true;
				}
				return end > start;
			},
			{
				message: t("EventForm.validation.endBeforeStart"),
				path: ["endDate"],
			},
		);

export const getCreateEventSchema = (t: TFunction) =>
	getEventFormSchema(t)
		.refine((data) => !data.startDate || new Date(data.startDate) > new Date(), {
			message: t("EventForm.validation.startInFuture"),
			path: ["startDate"],
		})
		.refine((data) => !data.endDate || new Date(data.endDate) > new Date(), {
			message: t("EventForm.validation.endInFuture"),
			path: ["endDate"],
		});

const toMinutes = (value: string) => Math.floor(new Date(value).getTime() / 60000);

export const getUpdateEventSchema = (
	t: TFunction,
	original: { startDate: string; endDate: string },
) =>
	getEventFormSchema(t)
		.refine(
			(data) =>
				!data.startDate ||
				new Date(data.startDate) > new Date() ||
				!original.startDate ||
				toMinutes(data.startDate) === toMinutes(original.startDate),
			{ message: t("EventForm.validation.startInFuture"), path: ["startDate"] },
		)
		.refine(
			(data) =>
				!data.endDate ||
				new Date(data.endDate) > new Date() ||
				!original.endDate ||
				toMinutes(data.endDate) === toMinutes(original.endDate),
			{ message: t("EventForm.validation.endInFuture"), path: ["endDate"] },
		);
