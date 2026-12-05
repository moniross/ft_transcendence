import { useObjectUrl } from "@reactuses/core";
import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/hooks/auth/useAuth";
import { fetchPrivateFileBlob } from "@/services/fileService";

export const usePrivateFilePreview = (path: string | null | undefined): string | null => {
	const { user } = useAuth();
	const apiPath = typeof path === "string" && path.startsWith("/api/") ? path : null;

	const { data: blob } = useQuery({
		queryKey: ["private-file", user?.id ?? null, apiPath],
		queryFn: ({ signal }) => fetchPrivateFileBlob(apiPath!, signal),
		enabled: Boolean(apiPath),
		retry: false,
	});

	const previewUrl = useObjectUrl(apiPath ? blob : undefined);

	return previewUrl ?? null;
};

export default usePrivateFilePreview;
