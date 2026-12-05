import type { ImgHTMLAttributes } from "react";

import { usePrivateFilePreview } from "@/hooks";

type CoverProps = ImgHTMLAttributes<HTMLImageElement> & { src: string };

function PrivateCoverImage({ src, ...props }: CoverProps) {
	const url = usePrivateFilePreview(src);

	return url ? <img src={url} {...props} /> : null;
}

export function EventCoverImage({
	src,
	isPublished = false,
	...props
}: CoverProps & { isPublished?: boolean }) {
	if (!isPublished && src.startsWith("/api/")) {
		return <PrivateCoverImage src={src} {...props} />;
	}

	return <img src={src} {...props} />;
}

export default EventCoverImage;
