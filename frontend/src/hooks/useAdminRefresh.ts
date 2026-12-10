import { useEffect, useRef } from "react";

import { onAdminRefresh, type AdminRefreshPayload } from "@/services/socket";

export const useAdminRefresh = (scope: AdminRefreshPayload["scope"], refetch: () => void) => {
	const refetchRef = useRef(refetch);

	useEffect(() => {
		refetchRef.current = refetch;
	}, [refetch]);

	useEffect(
		() =>
			onAdminRefresh((payload) => {
				if (payload.scope === scope) {
					refetchRef.current();
				}
			}),
		[scope],
	);
};

export default useAdminRefresh;
