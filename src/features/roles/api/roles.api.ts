import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { Permission, Role, RoleInput } from "../types";

export function getRoles({ institutionId, page, limit, q }: { institutionId: string; page: number; limit: number; q?: string }) {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (q) params.set("q", q);
  return apiRequest<ApiList<Role>>(`/institutions/${institutionId}/roles?${params}`);
}
export function getRole(institutionId: string, roleId: string) { return apiRequest<Role>(`/institutions/${institutionId}/roles/${roleId}`); }
export function getGrantablePermissions() { return apiRequest<Permission[]>("/permissions"); }
export function createRole(institutionId: string, input: RoleInput) { return apiRequest<Role>(`/institutions/${institutionId}/roles`, { method: "POST", body: JSON.stringify(input) }); }
export function updateRole(institutionId: string, roleId: string, input: RoleInput) { return apiRequest<Role>(`/institutions/${institutionId}/roles/${roleId}`, { method: "PATCH", body: JSON.stringify(input) }); }
export function deleteRole(institutionId: string, roleId: string) { return apiRequest<void>(`/institutions/${institutionId}/roles/${roleId}`, { method: "DELETE" }); }
