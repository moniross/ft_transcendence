import { LuInfo, LuCircleCheck, LuTriangleAlert, LuCircleAlert } from "react-icons/lu";

const variants = {
	info: {
		container: "bg-bg-primary-subdued border-border-primary/40 text-text-primary",
		icon: LuInfo,
		iconColor: "text-icon-primary",
	},
	success: {
		container: "bg-bg-success-subdued border-border-success/40 text-text-success",
		icon: LuCircleCheck,
		iconColor: "text-icon-success",
	},
	warning: {
		container: "bg-bg-warning-subdued border-border-warning/40 text-text-warning",
		icon: LuTriangleAlert,
		iconColor: "text-icon-warning",
	},
	error: {
		container: "bg-bg-error-subdued border-border-error/40 text-text-error",
		icon: LuCircleAlert,
		iconColor: "text-icon-error",
	},
	neutral: {
		container: "bg-bg-secondary border-border-default text-text-default",
		icon: LuInfo,
		iconColor: "text-icon-secondary",
	},
};

// Semantic aliases mapped to core token styles
const alertVariants = {
	...variants,
	primary: variants.info,
	danger: variants.error,
};

type AlertVariant = keyof typeof alertVariants;

export type { AlertVariant };
export { alertVariants as variants };
