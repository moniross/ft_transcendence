import { useCallback, useEffect, useState } from "react";

const SCROLL_CONTAINER_SELECTOR = "[data-overlayscrollbars-viewport]";

const getScrollContainer = () => document.querySelector<HTMLElement>(SCROLL_CONTAINER_SELECTOR);

export const useHomeSectionScroll = (sectionIds: readonly string[]) => {
	const [activeSectionDepth, setActiveSectionDepth] = useState(0);

	useEffect(() => {
		let frame = 0;

		const updateActiveSection = () => {
			frame = 0;
			const container = getScrollContainer();
			const viewportHeight = container?.clientHeight || window.innerHeight;
			const threshold = Math.min(viewportHeight * 0.35, 260);
			const nearBottom = container
				? container.scrollTop + container.clientHeight >= container.scrollHeight - 40
				: window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;

			if (nearBottom && sectionIds.length > 0) {
				const lastSection = document.getElementById(sectionIds[sectionIds.length - 1]);
				if (lastSection && lastSection.getBoundingClientRect().top < viewportHeight) {
					setActiveSectionDepth(sectionIds.length);
					return;
				}
			}

			let nextDepth = 0;
			for (let index = 0; index < sectionIds.length; index += 1) {
				const element = document.getElementById(sectionIds[index]);
				if (element && element.getBoundingClientRect().top <= threshold) {
					nextDepth = index + 1;
				}
			}
			setActiveSectionDepth(nextDepth);
		};

		const scheduleUpdate = () => {
			if (!frame) {
				frame = window.requestAnimationFrame(updateActiveSection);
			}
		};

		updateActiveSection();
		document.addEventListener("scroll", scheduleUpdate, { passive: true, capture: true });
		window.addEventListener("resize", scheduleUpdate, { passive: true });

		return () => {
			if (frame) {
				window.cancelAnimationFrame(frame);
			}
			document.removeEventListener("scroll", scheduleUpdate, true);
			window.removeEventListener("resize", scheduleUpdate);
		};
	}, [sectionIds]);

	const scrollToSection = useCallback((sectionId?: string) => {
		if (!sectionId) {
			getScrollContainer()?.scrollTo({ top: 0, behavior: "smooth" });
			window.scrollTo({ top: 0, behavior: "smooth" });
			return;
		}
		document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
	}, []);

	return { activeSectionDepth, scrollToSection };
};
