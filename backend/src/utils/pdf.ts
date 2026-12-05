import { randomUUID } from "node:crypto";
import path from "node:path";
import fs from "fs-extra";
import { EncryptedPDFError, PDFDocument } from "pdf-lib";
import { APPLICATION_PDF_URL_PREFIX, uploadedPdfUrlSchema } from "../validations/pdfValidation.js";
import { AppError } from "./errors.js";

const PRIVATE_UPLOADS_ROOT = path.resolve("uploads", "private");
const APPLICATIONS_PDF_DIR = path.join(PRIVATE_UPLOADS_ROOT, "organizer-applications");

async function validatePdf(buffer: Buffer): Promise<Buffer> {
	let pageCount: number;

	try {
		const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: false });
		pageCount = pdfDoc.getPageCount();
	} catch (err: unknown) {
		if (err instanceof EncryptedPDFError) {
			throw new AppError(400, "Encrypted or password-protected PDFs are not allowed");
		}
		throw new AppError(400, "Invalid or corrupted PDF file");
	}

	if (pageCount < 1) {
		throw new AppError(400, "PDF must contain at least one page");
	}

	return buffer;
}

async function savePdf(buffer: Buffer): Promise<string> {
	const filename = `${randomUUID()}.pdf`;
	const filePath = path.join(APPLICATIONS_PDF_DIR, filename);

	await fs.outputFile(filePath, buffer);

	return `${APPLICATION_PDF_URL_PREFIX}${filename}`;
}

function resolvePdfPath(url: string | null): string | null {
	const parsed = uploadedPdfUrlSchema.safeParse(url);
	if (!parsed.success) {
		return null;
	}
	return path.join(APPLICATIONS_PDF_DIR, `${parsed.data}.pdf`);
}

async function removePdf(url: string | null): Promise<void> {
	const filePath = resolvePdfPath(url);
	if (!filePath) {
		return;
	}

	await fs.remove(filePath).catch((error: unknown) => {
		console.error("Failed to delete private PDF", error);
	});
}

export {
	PRIVATE_UPLOADS_ROOT,
	APPLICATIONS_PDF_DIR,
	validatePdf,
	savePdf,
	resolvePdfPath,
	removePdf,
};
