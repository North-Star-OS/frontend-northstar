import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { CatalogFilters, Department, Subject } from "../types";

export type TeacherOption = { id: string; name: string; employeeNo: string; status: string };

function query(filters: CatalogFilters) {
  const params = new URLSearchParams({ page: String(filters.page), limit: String(filters.limit) });
  for (const key of ["q", "status", "type", "departmentId"] as const) if (filters[key]) params.set(key, String(filters[key]));
  return params.toString();
}
const base = (institutionId: string, resource: "departments" | "subjects") => `/institutions/${institutionId}/${resource}`;
export const getDepartments = (id: string, filters: CatalogFilters) => apiRequest<ApiList<Department>>(`${base(id, "departments")}?${query(filters)}`);
export const getDepartment = (id: string, departmentId: string) => apiRequest<Department>(`${base(id, "departments")}/${departmentId}`);
export const getActiveTeachers = (id: string) => apiRequest<ApiList<TeacherOption>>(`/institutions/${id}/teachers?page=1&limit=100&status=active`);
export const getSubjects = (id: string, filters: CatalogFilters) => apiRequest<ApiList<Subject>>(`${base(id, "subjects")}?${query(filters)}`);
export const createDepartment = (id: string, input: { name: string; code: string }) => apiRequest<Department>(base(id, "departments"), { method: "POST", body: JSON.stringify(input) });
export const updateDepartment = (id: string, recordId: string, input: Partial<{ name: string; code: string; status: Department["status"] }>) => apiRequest<Department>(`${base(id, "departments")}/${recordId}`, { method: "PATCH", body: JSON.stringify(input) });
export const deleteDepartment = (id: string, recordId: string) => apiRequest<void>(`${base(id, "departments")}/${recordId}`, { method: "DELETE" });
export const setDepartmentHead = (id: string, departmentId: string, teacherId: string | null) => apiRequest<Department>(`${base(id, "departments")}/${departmentId}/head`, { method: "PATCH", body: JSON.stringify({ teacherId }) });
export const createSubject = (id: string, input: { code: string; name: string; type: Subject["type"]; departmentId: string | null }) => apiRequest<Subject>(base(id, "subjects"), { method: "POST", body: JSON.stringify(input) });
export const updateSubject = (id: string, recordId: string, input: Partial<{ code: string; name: string; type: Subject["type"]; departmentId: string | null; status: Subject["status"] }>) => apiRequest<Subject>(`${base(id, "subjects")}/${recordId}`, { method: "PATCH", body: JSON.stringify(input) });
export const deleteSubject = (id: string, recordId: string) => apiRequest<void>(`${base(id, "subjects")}/${recordId}`, { method: "DELETE" });
