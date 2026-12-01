import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/catalog.api";
import type { CatalogFilters } from "../types";

export const catalogKeys = {
  departments: (id: string) => ["institution", id, "departments"] as const,
  subjects: (id: string) => ["institution", id, "subjects"] as const,
};
export function useDepartments(id: string, filters: CatalogFilters, enabled: boolean) {
  return useQuery({ queryKey: [...catalogKeys.departments(id), filters], queryFn: () => api.getDepartments(id, filters), enabled: enabled && Boolean(id) });
}
export function useDepartment(id: string, departmentId: string | undefined, enabled: boolean) {
  return useQuery({ queryKey: [...catalogKeys.departments(id), "detail", departmentId], queryFn: () => api.getDepartment(id, departmentId!), enabled: enabled && Boolean(id && departmentId) });
}
export function useActiveTeachers(id: string, enabled: boolean) {
  return useQuery({ queryKey: ["institution", id, "teachers", "head-options"], queryFn: () => api.getActiveTeachers(id), enabled: enabled && Boolean(id) });
}
export function useSubjects(id: string, filters: CatalogFilters, enabled: boolean) {
  return useQuery({ queryKey: [...catalogKeys.subjects(id), filters], queryFn: () => api.getSubjects(id, filters), enabled: enabled && Boolean(id) });
}
export function useCatalogMutations(id: string) {
  const client = useQueryClient();
  const refreshDepartments = () => { void client.invalidateQueries({ queryKey: catalogKeys.departments(id) }); void client.invalidateQueries({ queryKey: catalogKeys.subjects(id) }); };
  const refreshSubjects = () => { void client.invalidateQueries({ queryKey: catalogKeys.subjects(id) }); };
  return {
    createDepartment: useMutation({ mutationFn: (input: { name: string; code: string }) => api.createDepartment(id, input), onSuccess: refreshDepartments }),
    updateDepartment: useMutation({ mutationFn: ({ recordId, input }: { recordId: string; input: Partial<{ name: string; code: string; status: "active" | "inactive" }> }) => api.updateDepartment(id, recordId, input), onSuccess: refreshDepartments }),
    setDepartmentHead: useMutation({ mutationFn: ({ recordId, teacherId }: { recordId: string; teacherId: string | null }) => api.setDepartmentHead(id, recordId, teacherId), onSuccess: refreshDepartments }),
    deleteDepartment: useMutation({ mutationFn: (recordId: string) => api.deleteDepartment(id, recordId), onSuccess: refreshDepartments }),
    createSubject: useMutation({ mutationFn: (input: { code: string; name: string; type: "theory" | "practical" | "language"; departmentId: string | null }) => api.createSubject(id, input), onSuccess: refreshSubjects }),
    updateSubject: useMutation({ mutationFn: ({ recordId, input }: { recordId: string; input: Partial<{ code: string; name: string; type: "theory" | "practical" | "language"; departmentId: string | null; status: "active" | "inactive" }> }) => api.updateSubject(id, recordId, input), onSuccess: refreshSubjects }),
    deleteSubject: useMutation({ mutationFn: (recordId: string) => api.deleteSubject(id, recordId), onSuccess: refreshSubjects }),
  };
}
