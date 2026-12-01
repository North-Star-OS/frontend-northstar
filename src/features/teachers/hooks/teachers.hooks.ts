import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/teachers.api";
import type { TeacherFilters, TeacherInput, TeacherUpdate } from "../types";

export const teacherKeys = {
  all: (institutionId: string) => ["institution", institutionId, "teachers"] as const,
  list: (institutionId: string, filters: TeacherFilters) => [...teacherKeys.all(institutionId), "list", filters] as const,
  detail: (institutionId: string, teacherId: string) => [...teacherKeys.all(institutionId), "detail", teacherId] as const,
};
export function useTeachers(id: string, filters: TeacherFilters, enabled: boolean) {
  return useQuery({ queryKey: teacherKeys.list(id, filters), queryFn: () => api.getTeachers(id, filters), enabled: enabled && Boolean(id) });
}
export function useTeacher(id: string, teacherId: string, enabled: boolean) {
  return useQuery({ queryKey: teacherKeys.detail(id, teacherId), queryFn: () => api.getTeacher(id, teacherId), enabled: enabled && Boolean(id && teacherId) });
}
export function useTeacherMutations(id: string, teacherId = "") {
  const client = useQueryClient();
  const refresh = async () => { await client.invalidateQueries({ queryKey: teacherKeys.all(id) }); await client.invalidateQueries({ queryKey: ["institution", id, "setup-status"] }); };
  return {
    create: useMutation({ mutationFn: (input: TeacherInput) => api.createTeacher(id, input), onSuccess: refresh }),
    update: useMutation({ mutationFn: (input: TeacherUpdate) => api.updateTeacher(id, teacherId, input), onSuccess: refresh }),
    leave: useMutation({ mutationFn: () => api.markTeacherLeft(id, teacherId), onSuccess: refresh }),
  };
}
