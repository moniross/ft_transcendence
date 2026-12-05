export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_SIZE_MB = 3;
export const MAX_IMAGE_SIZE = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export const ALLOWED_PDF_TYPE = ["application/pdf"];
export const MAX_PDF_SIZE_MB = 5;
export const MAX_PDF_SIZE = MAX_PDF_SIZE_MB * 1024 * 1024;

export type FileValidationError = "empty" | "type" | "size";

export function validateFile(
	file: File,
	allowedTypes: readonly string[],
	maxSize: number,
): FileValidationError | null {
	if (file.size === 0) {
		return "empty";
	}
	if (!allowedTypes.includes(file.type)) {
		return "type";
	}
	if (file.size > maxSize) {
		return "size";
	}
	return null;
}

export function validatePdfFile(file: File): FileValidationError | null {
	return validateFile(file, ALLOWED_PDF_TYPE, MAX_PDF_SIZE);
}

export function validateImageFile(file: File): FileValidationError | null {
	return validateFile(file, ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE);
}

export function formatFileSize(bytes: number): string {
	if (bytes < 1024) {
		return `${bytes} B`;
	}
	if (bytes < 1024 * 1024) {
		return `${(bytes / 1024).toFixed(1)} KB`;
	}
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
