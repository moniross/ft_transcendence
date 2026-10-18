import { createPortal } from "react-dom";
import { useRef } from "react";
import { useEscapeKey, useBodyScrollLock, useFocus, useFocusTrap } from "@/hooks";
import { sizes, positions } from "./modalStyles";

import type { HTMLAttributes } from "react";
import type { ModalSize, ModalPosition } from "./modalStyles";

const ModalHeader = ({ className = "p-4", children, ...props }: HTMLAttributes<HTMLDivElement>) => {
	return (
		<div className={className} {...props}>
			{children}
		</div>
	);
};

const ModalBody = ({ className = "p-4", children, ...props }: HTMLAttributes<HTMLDivElement>) => {
	return (
		<div className={className} {...props}>
			{children}
		</div>
	);
};

const ModalFooter = ({
	className = "p-4 flex justify-end",
	children,
	...props
}: HTMLAttributes<HTMLDivElement>) => {
	return (
		<div className={className} {...props}>
			{children}
		</div>
	);
};

interface ModalProps extends HTMLAttributes<HTMLDivElement> {
	open?: boolean;
	onClose?: () => void;
	size?: ModalSize;
	position?: ModalPosition;
}

export const Modal = ({
	open = false,
	onClose,
	size = "md",
	position = "center",
	className = "",
	children,
	...props
}: ModalProps) => {
	const currentSize = sizes[size];
	const currentPosition = positions[position];

	const dialogRef = useRef<HTMLDivElement | null>(null);

	useEscapeKey(open, onClose);
	useBodyScrollLock(open);
	useFocus(open, dialogRef);
	useFocusTrap(open, dialogRef);

	if (!open) return null;

	return createPortal(
		<div className={`fixed inset-0 z-50 flex p-4 ${currentPosition}`}>
			<div
				className="absolute inset-0 bg-neutral-900/40 backdrop-blur-xs transition-opacity"
				onClick={onClose}
			/>

			<div
				ref={dialogRef}
				tabIndex={-1}
				className={`relative w-full ${currentSize} rounded-lg border-thin border-border-default bg-bg-default shadow-lg ${className}`}
				{...props}
			>
				{children}
			</div>
		</div>,
		document.body,
	);
};

// Compound Component (compound component = several related components)
Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;

export default Modal;
