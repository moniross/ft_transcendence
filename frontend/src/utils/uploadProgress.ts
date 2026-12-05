import type { AxiosProgressEvent } from "axios";

export type UploadProgressCallback = (percent: number) => void;

export const createUploadProgressHandler = (onProgress?: UploadProgressCallback) => {
	const handleProgress = (e: AxiosProgressEvent) => {
		if (!onProgress || typeof e.progress !== "number") {
			return;
		}
		const percent = Math.round(e.progress * 100);
		onProgress(Math.min(100, percent));
	};

	return handleProgress;
};
