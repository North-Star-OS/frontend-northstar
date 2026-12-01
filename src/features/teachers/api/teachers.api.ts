import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { Teacher, TeacherFilters, TeacherInput, TeacherUpdate } from "../types";

function search(filters: TeacherFilters) {
  const params = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit) });
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.departmentId) params.set("departmentId", filters.departmentId);
  return params.toString();
}
const base = (id: string) => `/institutions/${id}/teachers`;
export const getTeachers = (id: string, filters: TeacherFilters) => apiRequest<ApiList<Teacher>>(`${base(id)}?${search(filters)}`);
export const getTeacher = (id: string, teacherId: string) => apiRequest<Teacher>(`${base(id)}/${teacherId}`);
export const createTeacher = (id: string, input: TeacherInput) => apiRequest<Teacher>(base(id), { method: "POST", body: JSON.stringify(input) });
export const updateTeacher = (id: string, teacherId: string, input: TeacherUpdate) => apiRequest<Teacher>(`${base(id)}/${teacherId}`, { method: "PATCH", body: JSON.stringify(input) });
export const markTeacherLeft = (id: string, teacherId: string) => apiRequest<Teacher>(`${base(id)}/${teacherId}/leave`, { method: "POST", body: "{}" });
