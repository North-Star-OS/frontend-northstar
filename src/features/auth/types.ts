import type { SessionUser } from "@/shared/auth/session";

export type { SessionUser } from "@/shared/auth/session";
export type TokenResponse = { accessToken: string; tokenType: "Bearer"; expiresIn: number };
export type LoginInput = { email: string; password: string };
export type AcceptInviteInput = { token: string; password: string };
export type UpdateProfileInput = { name?: string; phone?: string | null };
export type ChangePasswordInput = { currentPassword: string; newPassword: string };
export type AuthUser = SessionUser;
