import { isAxiosError } from "axios";
import i18n from "@/i18n";
import en from "@/i18n/locales/en.json";
import { MIN_PAID_PRICE_MAD } from "@/validations/eventValidation";

type ErrorBody = { code?: unknown; message?: string | string[] };

export const getApiErrorMessage = (error: unknown, fallback: string) => {
	if (!isAxiosError<ErrorBody>(error)) {
		return fallback;
	}
	if (!error.response) {
		return i18n.t("ApiErrors.NETWORK_ERROR");
	}
	const code = error.response.data?.code;
	if (typeof code === "string" && Object.hasOwn(en.ApiErrors, code)) {
		return i18n.t(`ApiErrors.${code}`, { min: MIN_PAID_PRICE_MAD });
	}
	// Endpoints that do not send a code yet still say something specific.
	const message = error.response.data?.message;
	return (Array.isArray(message) ? message[0] : message) ?? fallback;
};
