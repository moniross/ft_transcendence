import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useSessionRestore } from "@/hooks/auth/useSessionRestore";
import { logoutUser } from "@/services/authService";
import type { MeUser, UpdatedUserFields } from "@/types";

import { AuthContext } from "./AuthContext";
import { setApiToken, setOnAuthFailure } from "@/services/api";

export function AuthProvider({ children }: { children: ReactNode }) {
	const queryClient = useQueryClient();
	const [user, setUser] = useState<MeUser | null>(null);
	const [accessToken, setAccessToken] = useState<string | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [sessionId, setSessionId] = useState<number | null>(null);
	const sessionCounterRef = useRef(0);
	const activeSessionIdRef = useRef<number | null>(null);
	const previousUserIdRef = useRef<string | null>(null);

	const clearAuthState = useCallback(() => {
		activeSessionIdRef.current = null;
		previousUserIdRef.current = null;
		setSessionId(null);
		setUser(null);
		setAccessToken(null);
		setApiToken(null);
		queryClient.clear();
		localStorage.removeItem("eventra_has_session");
	}, [queryClient]);

	useEffect(() => {
		setOnAuthFailure(() => {
			if (activeSessionIdRef.current === null) {
				return false;
			}
			clearAuthState();
			return true;
		});
		return () => {
			setOnAuthFailure(null);
		};
	}, [clearAuthState]);

	const updateAccessToken = useCallback((token: string) => {
		if (activeSessionIdRef.current === null) {
			return false;
		}
		setAccessToken(token);
		setApiToken(token);
		return true;
	}, []);

	const login = (u: MeUser, token: string) => {
		if (previousUserIdRef.current && previousUserIdRef.current !== u.id) {
			queryClient.clear();
		}
		previousUserIdRef.current = u.id;
		const nextSessionId = ++sessionCounterRef.current;
		activeSessionIdRef.current = nextSessionId;
		setSessionId(nextSessionId);
		setUser(u);
		setAccessToken(token);
		localStorage.setItem("eventra_has_session", "1");
	};

	const logout = async () => {
		activeSessionIdRef.current = null;
		setSessionId(null);
		try {
			await logoutUser();
		} catch {
		} finally {
			clearAuthState();
		}
	};

	const updateUser = (updatedFields: UpdatedUserFields) => {
		if (sessionId === null || activeSessionIdRef.current !== sessionId) {
			return;
		}
		setUser((prev) => (prev ? { ...prev, ...updatedFields } : null));
	};

	useSessionRestore({ login, setUser, setAccessToken, setIsLoading });

	return (
		<AuthContext.Provider
			value={{
				user,
				accessToken,
				isAuthenticated: !!user,
				isLoading,
				login,
				logout,
				updateUser,
				updateAccessToken,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
}
