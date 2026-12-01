import { env } from "@/config/env";
import { ApiError } from "./ApiError";
import type { ApiEnvelope, ApiErrorBody } from "./types";
import { session } from "@/shared/auth/session";

type RequestOptions = RequestInit & { skipAuth?: boolean; skipRefresh?: boolean };

const publicAuthPath = /\/auth\/(login|refresh|logout|forgot-password|reset-password|accept-invite)$/;
let refreshPromise: Promise<string> | null = null;

async function requestRefresh(failedToken: string | null = null): Promise<string> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    const perform = async () => {
      const response = await fetch(`${env.VITE_API_BASE_URL}/auth/refresh`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: "{}",
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null) as ApiErrorBody | null;
        throw new ApiError(body?.error.message ?? "Your session has expired.", response.status, body?.error.code ?? "SESSION_EXPIRED", body?.error.details ?? {});
      }
      const body = await response.json() as ApiEnvelope<{ accessToken: string }>;
      session.setAccessToken(body.data.accessToken);
      return body.data.accessToken;
    };
    const locks = typeof navigator !== "undefined" ? navigator.locks : undefined;
    if (locks) {
      return locks.request("northstar-auth-refresh", async () => {
        const active = session.getAccessToken();
        if (active && active !== failedToken) return active;
        return perform();
      });
    }
    return perform();
  })().finally(() => { refreshPromise = null; });
  return refreshPromise;
}

export async function restoreAccessToken(): Promise<string> {
  return requestRefresh(null);
}

export async function apiRequest<T>(
  path: string,
  init?: RequestOptions,
): Promise<T> {
  const { skipAuth = false, skipRefresh = false, ...requestInit } = init ?? {};
  const request = (token: string | null) => {
    const headers = new Headers(requestInit.headers);
    if (!(requestInit.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    if (token && !skipAuth) headers.set("Authorization", `Bearer ${token}`);
    return fetch(`${env.VITE_API_BASE_URL}${path}`, { ...requestInit, credentials: "include", headers });
  };
  const usedToken = skipAuth ? null : session.getAccessToken();
  let response = await request(usedToken);

  if (response.status === 401 && !skipAuth && !skipRefresh && !publicAuthPath.test(path)) {
    try {
      const currentToken = session.getAccessToken();
      const token = currentToken && currentToken !== usedToken
        ? currentToken
        : await requestRefresh(usedToken);
      response = await request(token);
    } catch {
      session.setAccessToken(null);
      throw await parseApiError(response);
    }
  }

  if (!response.ok) throw await parseApiError(response);

  if (response.status === 204) return undefined as T;
  const body = await response.json() as ApiEnvelope<T> & { meta?: { page: number; limit: number; total: number } };
  return body.meta ? { data: body.data, meta: body.meta } as T : body.data;
}

async function parseApiError(response: Response): Promise<ApiError> {
  const body = await response.json().catch(() => null) as ApiErrorBody | null;
  return new ApiError(
    body?.error.message ?? "The request could not be completed.",
    response.status,
    body?.error.code ?? "REQUEST_ERROR",
    body?.error.details ?? {},
  );
}
