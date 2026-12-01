import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { ImportStatus, Student, StudentFilters, StudentInput, StudentUpdate } from "../types";
const base = (id: string) => `/institutions/${id}/students`;
export function getStudents(id: string, filters: StudentFilters) {
  const params = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit) });
  if (filters.q) params.set("q", filters.q); if (filters.status) params.set("status", filters.status);
  return apiRequest<ApiList<Student>>(`${base(id)}?${params}`);
}
export const createStudent = (id: string, input: StudentInput) => apiRequest<Student>(base(id), { method: "POST", body: JSON.stringify(input) });
export const getStudent = (id: string, studentId: string) => apiRequest<Student>(`${base(id)}/${studentId}`);
export const importStudents = (id: string, file: File) => { const body = new FormData(); body.set("file", file); return apiRequest<{ jobId: string; status: string }>(`${base(id)}/import`, { method: "POST", body }); };
export const getImportStatus = (id: string, jobId: string) => apiRequest<ImportStatus>(`${base(id)}/import/${encodeURIComponent(jobId)}`);
export const updateStudent = (id: string, studentId: string, input: StudentUpdate) => apiRequest<Student>(`${base(id)}/${studentId}`, { method: "PATCH", body: JSON.stringify(input) });
export const markStudentLeft = (id: string, studentId: string, input: { leftOn: string; reason: string }) => apiRequest<Student>(`${base(id)}/${studentId}/leave`, { method: "POST", body: JSON.stringify(input) });
