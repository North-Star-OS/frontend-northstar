import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { InstitutionUser, UserInput, UserListParams } from "../types";

function base(id: string) { return `/institutions/${id}/users`; }
export function getUsers(institutionId: string, filters: UserListParams) {
  const params = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit) });
  if (filters.q) params.set("q", filters.q);
  if (filters.roleId) params.set("roleId", filters.roleId);
  if (filters.status) params.set("status", filters.status);
  return apiRequest<ApiList<InstitutionUser>>(`${base(institutionId)}?${params}`);
}
export function getUser(institutionId: string, userId: string) { return apiRequest<InstitutionUser>(`${base(institutionId)}/${userId}`); }
export function createUser(institutionId: string, input: UserInput) { return apiRequest<InstitutionUser>(base(institutionId), { method: "POST", body: JSON.stringify(input) }); }
export function updateUser(institutionId: string, userId: string, input: { name?: string; phone?: string | null; roleId?: string }) { return apiRequest<InstitutionUser>(`${base(institutionId)}/${userId}`, { method: "PATCH", body: JSON.stringify(input) }); }
export function setUserActive(institutionId: string, userId: string, active: boolean) { return apiRequest<InstitutionUser>(`${base(institutionId)}/${userId}/${active ? "activate" : "deactivate"}`, { method: "PATCH", body: "{}" }); }
export function resendUserInvite(institutionId: string, userId: string) { return apiRequest<{ userId: string; status: string; inviteSent: boolean }>(`${base(institutionId)}/${userId}/invite`, { method: "POST", body: "{}" }); }
export function deleteUser(institutionId: string, userId: string) { return apiRequest<void>(`${base(institutionId)}/${userId}`, { method: "DELETE", body: "{}" }); }
