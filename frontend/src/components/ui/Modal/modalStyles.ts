const sizes = {
	sm: "max-w-sm",
	md: "max-w-md",
	lg: "max-w-lg",
	xl: "max-w-xl",
};

const positions = {
	center: "items-center justify-center",
	topCenter: "items-start justify-center pt-16 sm:pt-20",
};

type ModalSize = keyof typeof sizes;
type ModalPosition = keyof typeof positions;

export type { ModalSize, ModalPosition };
export { sizes, positions };
