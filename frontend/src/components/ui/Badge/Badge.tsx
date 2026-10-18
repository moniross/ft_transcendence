import { variants, dotVariants, sizes, shapes } from "./badgeStyles";

import type { BadgeSize, BadgeVariant, BadgeShape } from "./badgeStyles";
import type { HTMLAttributes, ReactNode } from "react";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
	variant?: BadgeVariant;
	size?: BadgeSize;
	shape?: BadgeShape;
	withDot?: boolean;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
}

export const Badge = ({
	children,
	variant = "primary",
	size = "md",
	shape = "pill",
	withDot = false,
	leftIcon,
	rightIcon,
	className = "",
	...props
}: BadgeProps) => {
	const currentVariant = variants[variant];
	const currentDot = dotVariants[variant];
	const currentSize = sizes[size];
	const currentShape = shapes[shape];

	return (
		<span
			className={`inline-flex items-center justify-center font-medium border-thin ${currentVariant} ${currentSize} ${currentShape} ${className}`}
			{...props}
		>
			{withDot && <span className={`size-1.5 rounded-full shrink-0 ${currentDot}`} />}
			{leftIcon}
			<span>{children}</span>
			{rightIcon}
		</span>
	);
};

export default Badge;
