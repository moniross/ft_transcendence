import { tv, type VariantProps } from "@heroui/styles";

export const progressBarStyles = tv({
	defaultVariants: {
		size: "sm",
		color: "primary",
	},

	slots: {
		base: "w-full",
		header: "flex items-center justify-between gap-2 text-xs",
		label: "text-secondary",
		output: "ms-auto font-medium text-default",
	},

	variants: {
		size: {
			sm: {},
			md: {},
			lg: {},
		},
		color: {
			primary: {},
			default: {},
			success: {},
			warning: {},
			danger: {},
		},
	},
});

export type ProgressBarStyleProps = VariantProps<typeof progressBarStyles>;

export const colorMap: Record<
	NonNullable<ProgressBarStyleProps["color"]>,
	"accent" | "default" | "success" | "warning" | "danger"
> = {
	primary: "accent",
	default: "default",
	success: "success",
	warning: "warning",
	danger: "danger",
};
