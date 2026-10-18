import { useContext } from "react";
import { getStyles } from "./formStyles";
import FieldContext from "./fieldContext";

const inputSizes = {
	sm: "h-8 text-sm",
	md: "h-10 text-base",
	lg: "h-12 text-base",
};

import type { InputHTMLAttributes, ReactNode } from "react";
import type { ControlStyleOptions } from "./formStyles";

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
	variant?: ControlStyleOptions["variant"];
	size?: keyof typeof inputSizes;
	focusStyle?: boolean;
	leftIcon?: ReactNode;
	rightIcon?: ReactNode;
}

export const Input = ({
	variant = "primary",
	size = "md",
	focusStyle = true,
	disabled = false,
	className = "",
	leftIcon,
	rightIcon,
	...props
}: InputProps) => {
	const fieldContext = useContext(FieldContext);
	const currentSize = inputSizes[size];

	const controlClasses = getStyles({
		variant,
		invalid: Boolean(fieldContext?.invalid),
		disabled,
		focus: "focusWithin",
		focusStyle,
	});

	return (
		<div
			className={`flex w-full items-center gap-2 px-3 ${controlClasses} ${currentSize} ${className}`}
		>
			{leftIcon}
			<input
				id={fieldContext?.id}
				disabled={disabled}
				className="flex-1 bg-transparent outline-none placeholder:text-text-tertiary disabled:cursor-not-allowed"
				{...props}
			/>
			{rightIcon}
		</div>
	);
};

export default Input;
