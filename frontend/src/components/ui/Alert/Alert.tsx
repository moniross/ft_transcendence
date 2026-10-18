import { LuX } from "react-icons/lu";
import Button from "../Button/Button";

import type { HTMLAttributes, ReactNode } from "react";
import { variants } from "./alertStyles";
import type { AlertVariant } from "./alertStyles";

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
	variant?: AlertVariant;
	icon?: ReactNode;
	onClose?: () => void;
}

export const Alert = ({
	children,
	variant = "info",
	title,
	icon = true,
	onClose,
	className = "",
	...props
}: AlertProps) => {
	const current = variants[variant];
	const VariantIcon = current.icon;

	return (
		<div
			className={`flex items-start gap-3 rounded-lg border-thin p-4 ${current.container} ${className}`}
			{...props}
		>
			{icon && (
				<span className={`shrink-0 mt-0.5 ${current.iconColor}`}>
					{typeof icon === "boolean" ? (
						<VariantIcon
							className="size-icon-md"
							strokeWidth="var(--icon-stroke-width)"
						/>
					) : (
						icon
					)}
				</span>
			)}

			<div className="flex-1 text-sm leading-relaxed">
				{title && <h5 className="font-semibold mb-1">{title}</h5>}
				<div>{children}</div>
			</div>

			{onClose && (
				<Button
					variant="secondary"
					size="sm"
					iconOnly
					onClick={onClose}
					title="Dismiss alert"
					className="shrink-0 opacity-70 hover:opacity-100"
				>
					<LuX className="size-icon-sm" strokeWidth="var(--icon-stroke-width)" />
				</Button>
			)}
		</div>
	);
};

export default Alert;
