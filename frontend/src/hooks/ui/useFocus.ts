import { useEffect } from "react";
import type { RefObject } from "react";

export const useFocus = (open: boolean, dialogRef: RefObject<HTMLElement | null>) => {
	useEffect(() => {
		if (!open) return;

		// document.activeElement is The element currently focused :)
		const previousFocus = document.activeElement;

		if (dialogRef.current && !dialogRef.current.contains(previousFocus)) {
			dialogRef.current.focus();
		}
		return () => {
			if (previousFocus instanceof HTMLElement) previousFocus.focus();
		};
	}, [open, dialogRef]);
};

export default useFocus;
