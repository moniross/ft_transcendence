import { useCallback, useEffect, useRef, useState } from "react";

const fallbackCopy = (text: string): boolean => {
	const textarea = document.createElement("textarea");
	textarea.value = text;
	textarea.setAttribute("readonly", "");
	textarea.style.position = "fixed";
	textarea.style.opacity = "0";
	document.body.appendChild(textarea);
	textarea.select();
	try {
		return document.execCommand("copy");
	} catch {
		return false;
	} finally {
		document.body.removeChild(textarea);
	}
};

export const copyTextToClipboard = async (text: string): Promise<boolean> => {
	if (navigator.clipboard?.writeText) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			// Fall back to execCommand when Clipboard API is blocked or unavailable
		}
	}
	return fallbackCopy(text);
};

export const useCopyToClipboard = (resetDelayMs = 2500) => {
	const [copied, setCopied] = useState(false);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (timeoutRef.current !== null) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	const copy = useCallback(
		async (text: string): Promise<boolean> => {
			const ok = await copyTextToClipboard(text);
			if (!ok) {
				return false;
			}
			setCopied(true);
			if (timeoutRef.current !== null) {
				clearTimeout(timeoutRef.current);
			}
			timeoutRef.current = setTimeout(() => setCopied(false), resetDelayMs);
			return true;
		},
		[resetDelayMs],
	);

	return { copied, copy };
};
