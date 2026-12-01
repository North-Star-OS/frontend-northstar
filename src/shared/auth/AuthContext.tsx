import { createContext, useContext } from "react";
import type { SessionUser } from "./session";
export type LoginInput = { email: string; password: string };

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";
export type AuthContextValue = {
  status: AuthStatus;
  user: SessionUser | null;
  login: (input: LoginInput) => Promise<SessionUser>;
  logout: () => Promise<void>;
  updateUser: (user: SessionUser) => void;
};
export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
