import { apiRequest } from "@/shared/api/client";
import type { AcceptInviteInput, ChangePasswordInput, LoginInput, SessionUser, TokenResponse, UpdateProfileInput } from "../types";

export function loginRequest(input: LoginInput) {
  return apiRequest<TokenResponse>("/auth/login", { method: "POST", body: JSON.stringify(input), skipAuth: true });
}

export function getCurrentUser() {
  return apiRequest<SessionUser>("/auth/me");
}

export function logoutRequest() {
  return apiRequest<{ loggedOut: boolean }>("/auth/logout", { method: "POST", body: "{}", skipAuth: true, skipRefresh: true });
}

export function acceptInviteRequest(input: AcceptInviteInput) {
  return apiRequest<{ userId: string; institutionId: string; status: string }>("/auth/accept-invite", { method: "POST", body: JSON.stringify(input), skipAuth: true });
}

export function forgotPasswordRequest(email: string) {
  return apiRequest<{ message: string }>("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }), skipAuth: true });
}

export function resetPasswordRequest(token: string, newPassword: string) {
  return apiRequest<{ reset: boolean }>("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, newPassword }), skipAuth: true });
}

export function updateProfileRequest(input: UpdateProfileInput) {
  return apiRequest<Pick<SessionUser, "id" | "name" | "email" | "phone">>("/auth/me", { method: "PATCH", body: JSON.stringify(input) });
}

export function changePasswordRequest(input: ChangePasswordInput) {
  return apiRequest<{ changed: boolean }>("/auth/change-password", { method: "POST", body: JSON.stringify(input) });
}
