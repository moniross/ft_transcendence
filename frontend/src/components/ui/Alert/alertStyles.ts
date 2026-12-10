import { alertVariants, tv, type VariantProps } from "@heroui/styles";

const { status } = alertVariants.variants;

export const alertStyles = tv({
	defaultVariants: {
		variant: "primary",
		radius: "lg",
	},

	slots: {
		base: `${alertVariants.slots.base} border`,
		content: alertVariants.slots.content,
		indicator: alertVariants.slots.indicator,
		title: `${alertVariants.slots.title} font-semibold`,
		description: `${alertVariants.slots.description} text-default text-sm`,
	},

	variants: {
		radius: {
			sm: { base: "rounded-sm" },
			md: { base: "rounded-md" },
			lg: { base: "rounded-lg" },
			full: { base: "rounded-full" },
		},
		variant: {
			primary: { base: `${status.accent.base} bg-primary-secondary border-primary` },
			secondary: { base: `${status.default.base} bg-surface-sunken border-secondary` },
			tertiary: {
				base: `${status.default.base} bg-surface-sunken`,
				title: "text-primary",
				indicator: "text-icon-primary",
			},
			success: { base: `${status.success.base} bg-success-secondary border-success` },
			warning: { base: `${status.warning.base} bg-warning-secondary border-warning` },
			danger: { base: `${status.danger.base} bg-danger-secondary border-danger` },
		},
	},
});

export type AlertStyleProps = VariantProps<typeof alertStyles>;

export const statusMap: Record<
	NonNullable<AlertStyleProps["variant"]>,
	NonNullable<VariantProps<typeof alertVariants>["status"]>
> = {
	primary: "accent",
	secondary: "default",
	tertiary: "default",
	success: "success",
	warning: "warning",
	danger: "danger",
};
