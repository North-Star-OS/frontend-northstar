import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { CreateInstitutionInput, Institution, UpdateInstitutionInput } from "../types";

export type InstitutionListParams = {
  page: number;
  limit: number;
  q?: string;
  type?: string;
  status?: string;
};

export function getInstitutions(params: InstitutionListParams) {
  const query = new URLSearchParams({
    page: String(params.page),
    limit: String(params.limit),
  });
  if (params.q) query.set("q", params.q);
  if (params.type) query.set("type", params.type);
  if (params.status) query.set("status", params.status);
  return apiRequest<ApiList<Institution>>(`/institutions?${query.toString()}`);
}

export function getInstitution(institutionId: string) {
  return apiRequest<Institution>(`/institutions/${institutionId}`);
}

export function createInstitution(input: CreateInstitutionInput) {
  return apiRequest<Institution>("/institutions", { method: "POST", body: JSON.stringify(input) });
}

export function updateInstitution(institutionId: string, input: UpdateInstitutionInput) {
  return apiRequest<Institution>(`/institutions/${institutionId}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function updateInstitutionStatus(institutionId: string, status: "active" | "suspended", reason?: string) {
  return apiRequest<Institution>(`/institutions/${institutionId}/status`, { method: "PATCH", body: JSON.stringify({ status, ...(reason ? { reason } : {}) }) });
}

export function deleteInstitution(institutionId: string) {
  return apiRequest<Institution>(`/institutions/${institutionId}`, { method: "DELETE" });
}

export function resendPrincipalInvite(institutionId: string) {
  return apiRequest<{ userId: string; inviteSent: boolean }>(`/institutions/${institutionId}/principal/invite`, { method: "POST", body: "{}" });
}

export function replacePrincipal(institutionId: string, input: { name: string; email: string; phone?: string }) {
  return apiRequest<{ principal: { id: string; name: string; email: string; status: string }; inviteSent: boolean }>(`/institutions/${institutionId}/principal`, { method: "PUT", body: JSON.stringify(input) });
}
