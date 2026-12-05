import multer, { MulterError } from "multer";
import type { Request, Response, NextFunction } from "express";

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const MAX_PDF_SIZE = 5 * 1024 * 1024;

type SingleFileUploadOptions = {
	fieldName: string;
	maxSize: number;
	emptyMessage: string;
	tooLargeMessage: string;
};

function createSingleFileUpload({
	fieldName,
	maxSize,
	emptyMessage,
	tooLargeMessage,
}: SingleFileUploadOptions) {
	const uploadMiddleware = multer({
		limits: {
			fileSize: maxSize,
			files: 1,
		},
	}).single(fieldName);

	return (req: Request, res: Response, next: NextFunction): void => {
		uploadMiddleware(req, res, (err: unknown) => {
			if (err === undefined) {
				if (!req.file || req.file.size === 0) {
					res.status(400).json({
						status: "error",
						message: emptyMessage,
					});
					return;
				}
				next();
			} else if (err instanceof MulterError) {
				if (err.code === "LIMIT_FILE_SIZE") {
					res.status(413).json({
						status: "error",
						message: tooLargeMessage,
					});
				} else {
					res.status(400).json({
						status: "error",
						message: err.message,
					});
				}
			} else {
				next(err);
			}
		});
	};
}

const uploadImage = createSingleFileUpload({
	fieldName: "image",
	maxSize: MAX_IMAGE_SIZE,
	emptyMessage: "A non-empty image file is required",
	tooLargeMessage: "Image must be 3 MB or smaller",
});

const uploadPdf = createSingleFileUpload({
	fieldName: "document",
	maxSize: MAX_PDF_SIZE,
	emptyMessage: "A non-empty PDF file is required",
	tooLargeMessage: "PDF must be 5 MB or smaller",
});

export { uploadImage, uploadPdf, MAX_IMAGE_SIZE, MAX_PDF_SIZE };
