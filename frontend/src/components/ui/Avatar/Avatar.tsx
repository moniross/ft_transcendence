import { useState } from "react";
import initials from "initials";
import { variants, sizes } from "./avatarStyles";

import type { HTMLAttributes } from "react";
import type { AvatarVariant, AvatarSize } from "./avatarStyles";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
	src?: string;
	name?: string;
	size?: AvatarSize;
	variant?: AvatarVariant;
}

export const Avatar = ({
	src,
	name = "",
	variant = "primary",
	size = "md",
	className = "",
	...props
}: AvatarProps) => {
	// Reset image error when src changes
	const [hasErrorForSrc, setHasErrorForSrc] = useState<string | null>(null);
	const currentSize = sizes[size];
	const currentVariant = variants[variant];
	const currentFallback = name ? initials(name).slice(0, 2).toUpperCase() : "?";

	return (
		<div
			className={`flex items-center justify-center overflow-hidden rounded-full border-thin ${currentSize} ${currentVariant} ${className}`}
			{...props}
		>
			{src && !(hasErrorForSrc === src) ? (
				<img
					src={src}
					alt={name || "Avatar"}
					className="size-full object-cover"
					onError={() => setHasErrorForSrc(src)}
				/>
			) : (
				<span>{currentFallback}</span>
			)}
		</div>
	);
};

export default Avatar;
