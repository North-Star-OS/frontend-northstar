import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { ClassCopyReport, ClassFilters, ClassInput, ClassUpdate, SchoolClass } from "../types";

function query(filters: ClassFilters) {
  const params = new URLSearchParams({ academicYearId: filters.academicYearId, page: String(filters.page), limit: String(filters.limit) });
  for (const key of ["term", "departmentId", "status", "q"] as const) if (filters[key] !== undefined && filters[key] !== "") params.set(key, String(filters[key]));
  return params.toString();
}
const base = (institutionId: string) => `/institutions/${institutionId}/classes`;
export const getClasses = (institutionId: string, filters: ClassFilters) => apiRequest<ApiList<SchoolClass>>(`${base(institutionId)}?${query(filters)}`);
export const getClass = (institutionId: string, classId: string) => apiRequest<SchoolClass>(`${base(institutionId)}/${classId}`);
export const createClass = (institutionId: string, input: ClassInput) => apiRequest<SchoolClass>(base(institutionId), { method: "POST", body: JSON.stringify(input) });
export const updateClass = (institutionId: string, classId: string, input: ClassUpdate) => apiRequest<SchoolClass>(`${base(institutionId)}/${classId}`, { method: "PATCH", body: JSON.stringify(input) });
export const deleteClass = (institutionId: string, classId: string) => apiRequest<void>(`${base(institutionId)}/${classId}`, { method: "DELETE" });
export const copyClasses = (institutionId: string, fromYearId: string, toYearId: string) => apiRequest<ClassCopyReport>(`${base(institutionId)}/copy`, { method: "POST", body: JSON.stringify({ fromYearId, toYearId }) });
