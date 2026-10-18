import { useContext } from "react";
import { getStyles } from "./formStyles";
import FieldContext from "./fieldContext";

import type { TextareaHTMLAttributes } from "react";
import type { ControlStyleOptions } from "./formStyles";

const textareaSizes = {
	sm: "min-h-20 px-2 py-2 text-sm",
	md: "min-h-24 px-3 py-2 text-base",
	lg: "min-h-32 px-4 py-3 text-base",
};

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	variant?: ControlStyleOptions["variant"];
	size?: keyof typeof textareaSizes;
	focusStyle?: boolean;
}

export const Textarea = ({
	variant = "primary",
	size = "md",
	focusStyle = true,
	disabled = false,
	className = "",
	...props
}: TextareaProps) => {
	const fieldContext = useContext(FieldContext);
	const currentSize = textareaSizes[size];

	const controlClasses = getStyles({
		variant,
		invalid: Boolean(fieldContext?.invalid),
		disabled,
		focus: "focus",
		focusStyle,
	});

	return (
		<textarea
			id={fieldContext?.id}
			disabled={disabled}
			className={`w-full resize-y placeholder:text-text-tertiary outline-none ${controlClasses} ${currentSize} ${className}`}
			{...props}
		/>
	);
};

export default Textarea;
