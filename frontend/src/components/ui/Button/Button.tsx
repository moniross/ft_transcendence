import { LuLoader } from "react-icons/lu";
import { baseClasses, sizes, iconOnlySizes, variants } from "./buttonStyles";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { ButtonSize, ButtonVariant } from "./buttonStyles";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	size?: ButtonSize;
	loading?: boolean;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
	iconOnly?: boolean;
}

export const Button = ({
	children,
	variant = "primary",
	size = "md",
	loading = false,
	leftIcon,
	rightIcon,
	iconOnly = false,
	disabled = false,
	type = "button",
	className = "",
	onClick,
	...props
}: ButtonProps) => {
	const isDisabled = loading || disabled;

	const currentSize = iconOnly ? iconOnlySizes[size] : sizes[size];
	const currentVariant = variants[variant];

	return (
		<button
			type={type}
			disabled={isDisabled}
			className={`${baseClasses} ${currentVariant} ${currentSize} ${className}`}
			onClick={onClick}
			{...props}
		>
			<span className="inline-flex items-center justify-center gap-2">
				{iconOnly ? (
					children
				) : (
					<>
						{leftIcon}
						{children}
						{rightIcon}
					</>
				)}
			</span>

			{loading && <LuLoader className="animate-spin size-icon-sm ml-1" />}
		</button>
	);
};

export default Button;
