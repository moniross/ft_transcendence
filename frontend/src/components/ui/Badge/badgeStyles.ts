const variants = {
	primary: "bg-bg-primary-subdued text-text-primary border-transparent",
	secondary: "bg-bg-tertiary text-text-secondary border-transparent",
	neutral: "bg-bg-tertiary text-text-secondary border-transparent",
	success: "bg-bg-success-subdued text-text-success border-transparent",
	warning: "bg-bg-warning-subdued text-text-warning border-transparent",
	error: "bg-bg-error-subdued text-text-error border-transparent",
	danger: "bg-bg-error-subdued text-text-error border-transparent",
	outline: "bg-transparent text-text-secondary border-border-default",
};

const dotVariants = {
	primary: "bg-bg-primary",
	secondary: "bg-neutral-500",
	neutral: "bg-neutral-500",
	success: "bg-bg-success",
	warning: "bg-bg-warning",
	error: "bg-bg-error",
	danger: "bg-bg-error",
	outline: "bg-neutral-500",
};

const sizes = {
	sm: "px-2 py-0.5 text-xs gap-1",
	md: "px-2.5 py-0.5 text-xs gap-1.5",
	lg: "px-3 py-1 text-sm gap-2",
};

const shapes = {
	pill: "rounded-full",
	rounded: "rounded-md",
};

type BadgeVariant = keyof typeof variants;
type BadgeSize = keyof typeof sizes;
type BadgeShape = keyof typeof shapes;

export type { BadgeSize, BadgeVariant, BadgeShape };
export { variants, dotVariants, sizes, shapes };
