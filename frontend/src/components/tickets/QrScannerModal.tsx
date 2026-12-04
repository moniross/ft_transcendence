import { BrowserQRCodeReader } from "@zxing/browser";
import { ChecksumException, FormatException, NotFoundException } from "@zxing/library";
import { Modal } from "@heroui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui";

interface QrScannerModalProps {
	isOpen: boolean;
	onClose: () => void;
	onRetry?: () => void;
	onDecode: (value: string) => boolean;
	error?: string | null;
}

type ScannerError = "permissionDenied" | "noCamera" | "cameraUnavailable";

export const QrScannerModal = ({
	isOpen,
	onClose,
	onRetry,
	onDecode,
	error: externalError,
}: QrScannerModalProps) => {
	const { t } = useTranslation();
	const videoRef = useRef<HTMLVideoElement>(null);
	const controlsRef = useRef<{ stop: () => void } | null>(null);
	const acceptedRef = useRef(false);
	const [error, setError] = useState<ScannerError | null>(null);
	const [retryToken, setRetryToken] = useState(0);

	const stopCamera = useCallback(() => {
		controlsRef.current?.stop();
		controlsRef.current = null;
		const video = videoRef.current;
		if (video?.srcObject instanceof MediaStream) {
			video.srcObject.getTracks().forEach((track) => track.stop());
		}
		if (video) {
			video.srcObject = null;
		}
	}, []);

	useEffect(() => {
		if (!isOpen) {
			stopCamera();
			return;
		}

		let active = true;
		acceptedRef.current = false;
		const reader = new BrowserQRCodeReader();
		const start = async () => {
			let stream: MediaStream;
			try {
				stream = await navigator.mediaDevices.getUserMedia({
					video: { facingMode: { ideal: "environment" } },
				});
			} catch (caughtError) {
				if (!active) {
					return;
				}
				const name = caughtError instanceof DOMException ? caughtError.name : "";
				setError(
					name === "NotAllowedError" || name === "SecurityError"
						? "permissionDenied"
						: name === "NotFoundError" || name === "OverconstrainedError"
							? "noCamera"
							: "cameraUnavailable",
				);
				return;
			}
			if (!active) {
				stream.getTracks().forEach((track) => track.stop());
				return;
			}
			const video = videoRef.current;
			if (!video) {
				stream.getTracks().forEach((track) => track.stop());
				setError("cameraUnavailable");
				return;
			}
			video.srcObject = stream;
			await video.play().catch(() => {});
			if (!active) {
				stream.getTracks().forEach((track) => track.stop());
				video.srcObject = null;
				return;
			}
			try {
				const controls = await reader.decodeFromStream(
					stream,
					video,
					(result, decodeError) => {
						if (!active || acceptedRef.current) {
							return;
						}
						if (
							decodeError &&
							!(decodeError instanceof NotFoundException) &&
							!(decodeError instanceof ChecksumException) &&
							!(decodeError instanceof FormatException)
						) {
							active = false;
							setError("cameraUnavailable");
							stopCamera();
							return;
						}
						if (!result) {
							return;
						}
						if (onDecode(result.getText())) {
							acceptedRef.current = true;
							stopCamera();
						}
					},
				);
				controlsRef.current = controls;
				if (!active || acceptedRef.current) {
					controls.stop();
				}
			} catch {
				stream.getTracks().forEach((track) => track.stop());
				if (!active) {
					return;
				}
				setError("cameraUnavailable");
				stopCamera();
			}
		};
		if (!videoRef.current || !navigator.mediaDevices?.getUserMedia) {
			window.setTimeout(() => {
				if (active) {
					setError("cameraUnavailable");
				}
			}, 0);
		} else {
			void start();
		}
		return () => {
			active = false;
			stopCamera();
		};
	}, [isOpen, onDecode, retryToken, stopCamera]);

	const errorMessage = error ? t(`CheckIn.${error}`) : externalError;

	return (
		<Modal
			isOpen={isOpen}
			onOpenChange={(open) => {
				if (!open) {
					stopCamera();
					onClose();
				}
			}}
		>
			<Modal.Backdrop variant="blur">
				<Modal.Container placement="center" size="sm">
					<Modal.Dialog aria-labelledby="check-in-scanner-title">
						<Modal.Header className="flex flex-col items-start gap-1">
							<h2
								id="check-in-scanner-title"
								className="text-lg font-semibold text-default"
							>
								{t("CheckIn.scannerTitle")}
							</h2>
							<p className="text-sm text-secondary">{t("CheckIn.scannerHint")}</p>
						</Modal.Header>
						<Modal.Body className="flex flex-col items-center gap-4">
							<div className="relative aspect-square w-full max-w-sm overflow-hidden rounded-lg bg-black">
								<video
									ref={videoRef}
									className="h-full w-full object-cover"
									playsInline
									muted
									autoPlay
									aria-label={t("CheckIn.scannerHint")}
								/>
								<div className="pointer-events-none absolute inset-[15%] rounded-xl border-2 border-white shadow-[0_0_0_999px_rgba(0,0,0,0.35)]" />
							</div>
							{errorMessage && (
								<div role="alert" className="text-center text-sm text-danger">
									{errorMessage}
								</div>
							)}
							{error && (
								<Button
									variant="secondary"
									onClick={() => {
										setError(null);
										onRetry?.();
										setRetryToken((token) => token + 1);
									}}
								>
									{t("CheckIn.retry")}
								</Button>
							)}
						</Modal.Body>
						<Modal.Footer>
							<Button
								variant="secondary"
								onClick={() => {
									stopCamera();
									onClose();
								}}
							>
								{t("CheckIn.closeScanner")}
							</Button>
						</Modal.Footer>
					</Modal.Dialog>
				</Modal.Container>
			</Modal.Backdrop>
		</Modal>
	);
};

export default QrScannerModal;
