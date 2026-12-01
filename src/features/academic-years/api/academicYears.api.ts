import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { AcademicYear } from "../types";

export type AcademicYearFilters = { page: number; limit: number; q?: string; status?: AcademicYear["status"] };

export function getAcademicYears(institutionId: string, filters: AcademicYearFilters = { page: 1, limit: 100 }) {
  const params = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit) });
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  return apiRequest<ApiList<AcademicYear>>(
    `/institutions/${institutionId}/academic-years?${params.toString()}`,
  );
}

export function createAcademicYear(institutionId: string, input: Pick<AcademicYear, "name" | "startDate" | "endDate">) {
  return apiRequest<AcademicYear>(`/institutions/${institutionId}/academic-years`, { method: "POST", body: JSON.stringify(input) });
}

export function getAcademicYear(institutionId: string, yearId: string) {
  return apiRequest<AcademicYear>(`/institutions/${institutionId}/academic-years/${yearId}`);
}

export function updateAcademicYear(institutionId: string, yearId: string, input: Partial<Pick<AcademicYear, "name" | "startDate" | "endDate">>) {
  return apiRequest<AcademicYear>(`/institutions/${institutionId}/academic-years/${yearId}`, { method: "PATCH", body: JSON.stringify(input) });
}

export function deleteAcademicYear(institutionId: string, yearId: string) {
  return apiRequest<void>(`/institutions/${institutionId}/academic-years/${yearId}`, { method: "DELETE" });
}

export function activateAcademicYear(institutionId: string, yearId: string) {
  return apiRequest<AcademicYear>(`/institutions/${institutionId}/academic-years/${yearId}/activate`, { method: "POST", body: "{}" });
}

export function closeAcademicYear(institutionId: string, yearId: string) {
  return apiRequest<AcademicYear>(`/institutions/${institutionId}/academic-years/${yearId}/close`, { method: "POST", body: "{}" });
}
