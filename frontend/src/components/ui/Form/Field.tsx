import { useId } from "react";
import FieldContext from "./fieldContext";

import type { HTMLAttributes, ReactNode } from "react";

interface FieldProps extends HTMLAttributes<HTMLDivElement> {
	label?: ReactNode;
	hint?: ReactNode;
	error?: ReactNode;
	required?: boolean;
}

export const Field = ({
	children,
	label,
	hint,
	error,
	required,
	className = "",
	...props
}: FieldProps) => {
	const id = useId();

	return (
		<FieldContext.Provider value={{ id, invalid: Boolean(error) }}>
			<div className={`flex flex-col gap-1.5 ${className}`} {...props}>
				{label && (
					<label htmlFor={id} className="text-sm font-medium text-text-default">
						{label}
						{required && <span className="ml-1 text-danger-500">*</span>}
					</label>
				)}

				{children}

				{hint && <p className="text-xs text-text-secondary">{hint}</p>}
				{error && <p className="text-xs text-danger-500">{error}</p>}
			</div>
		</FieldContext.Provider>
	);
};

export default Field;
