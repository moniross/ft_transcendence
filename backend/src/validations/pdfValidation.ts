import { z } from "zod";
import { uuidSchema } from "./globalValidation.js";

export const APPLICATION_PDF_URL_PREFIX = "/api/uploads/organizer-applications/";

export const uploadedPdfUrlSchema = z
	.string()
	.startsWith(APPLICATION_PDF_URL_PREFIX)
	.endsWith(".pdf")
	.transform((value) => value.slice(APPLICATION_PDF_URL_PREFIX.length, -".pdf".length))
	.pipe(uuidSchema);
