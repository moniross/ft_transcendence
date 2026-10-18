import { useEffect } from "react";

export const useEscapeKey = (enabled: boolean, onClose?: () => void) => {
	useEffect(() => {
		if (!enabled) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") onClose?.();
		};

		document.addEventListener("keydown", handleKeyDown);

		return () => {
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [enabled, onClose]);
};

export default useEscapeKey;
