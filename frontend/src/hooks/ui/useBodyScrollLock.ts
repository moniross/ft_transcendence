import { useEffect } from "react";

let originalOverflow = "";
let originalPaddingRight = "";
let lockCount = 0;

export const useBodyScrollLock = (open: boolean) => {
	useEffect(() => {
		if (!open) return;

		if (lockCount === 0) {
			originalOverflow = document.body.style.overflow;
			originalPaddingRight = document.body.style.paddingRight;

			const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

			if (scrollbarWidth > 0) {
				const padding = parseFloat(getComputedStyle(document.body).paddingRight);
				document.body.style.paddingRight = `${padding + scrollbarWidth}px`;
			}

			document.body.style.overflow = "hidden";
		}

		lockCount++;

		return () => {
			lockCount = Math.max(0, lockCount - 1);

			if (lockCount === 0) {
				document.body.style.overflow = originalOverflow;
				document.body.style.paddingRight = originalPaddingRight;
			}
		};
	}, [open]);
};

export default useBodyScrollLock;
