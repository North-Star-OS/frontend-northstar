import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrentUser, loginRequest, logoutRequest, type LoginInput, type SessionUser } from "@/features/auth";
import { restoreAccessToken } from "@/shared/api/client";
import { AuthContext, type AuthStatus } from "@/shared/auth/AuthContext";
import { session } from "@/shared/auth/session";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = session.subscribe((event) => {
      if (event.type === "logout") {
        queryClient.clear();
        if (active) { setUser(null); setStatus("unauthenticated"); }
      }
    });
    void restoreAccessToken().then(getCurrentUser).then((currentUser) => {
      if (active) { setUser(currentUser); setStatus("authenticated"); }
    }).catch(() => {
      session.setAccessToken(null, false);
      if (active) { setUser(null); setStatus("unauthenticated"); }
    });
    return () => { active = false; unsubscribe(); };
  }, [queryClient]);

  const login = useCallback(async (input: LoginInput) => {
    const result = await loginRequest(input);
    session.setAccessToken(result.accessToken);
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser); setStatus("authenticated");
      return currentUser;
    } catch (error) {
      session.setAccessToken(null); setUser(null); setStatus("unauthenticated"); throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try { await logoutRequest(); } catch { /* Clear the local session even if the network is unavailable. */ } finally {
      session.setAccessToken(null); queryClient.clear(); setUser(null); setStatus("unauthenticated");
    }
  }, [queryClient]);
  const updateUser = useCallback((nextUser: SessionUser) => setUser(nextUser), []);
  const value = useMemo(() => ({ status, user, login, logout, updateUser }), [status, user, login, logout, updateUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
