import type { Request, Response, NextFunction } from "express";
import { prisma } from "../config/prisma.js";
import { uploadedPdfUrlSchema } from "../validations/pdfValidation.js";

async function authorizeApplicationPdf(
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<void | Response> {
	const documentPath = `${req.baseUrl}${req.path}`;
	const parsed = uploadedPdfUrlSchema.safeParse(documentPath);
	if (!parsed.success) {
		return res.status(404).json({ status: "error", message: "Document not found" });
	}

	try {
		const application = await prisma.organizer_applications.findFirst({
			where: { document_path: documentPath },
			select: { user_id: true },
		});

		if (!application) {
			return res.status(404).json({ status: "error", message: "Document not found" });
		}

		if (application.user_id !== req.user!.id && req.user!.role !== "ADMIN") {
			return res.status(403).json({
				status: "error",
				message: "You are not authorized to access this document",
			});
		}

		next();
	} catch (err: unknown) {
		if (err instanceof Error) {
			console.error(err.message);
		}
		return res.status(500).json({ status: "error", message: "Internal server error" });
	}
}

export { authorizeApplicationPdf };
