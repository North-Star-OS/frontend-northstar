import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/students.api";
import type { StudentFilters, StudentInput, StudentUpdate } from "../types";
export const studentKeys = { all: (id: string) => ["institution", id, "students"] as const, list: (id: string, filters: StudentFilters) => [...studentKeys.all(id), filters] as const, import: (id: string, jobId: string) => [...studentKeys.all(id), "import", jobId] as const };
export function useStudent(id: string, studentId: string, enabled: boolean) { return useQuery({ queryKey: [...studentKeys.all(id), "detail", studentId], queryFn: () => api.getStudent(id, studentId), enabled: enabled && Boolean(studentId) }); }
export function useStudents(id: string, filters: StudentFilters, enabled: boolean) { return useQuery({ queryKey: studentKeys.list(id, filters), queryFn: () => api.getStudents(id, filters), enabled: enabled && Boolean(id) }); }
export function useStudentImportStatus(id: string, jobId: string, enabled: boolean) { return useQuery({ queryKey: studentKeys.import(id, jobId), queryFn: () => api.getImportStatus(id, jobId), enabled: enabled && Boolean(jobId), refetchInterval: (q) => ["completed", "failed"].includes(q.state.data?.status ?? "") ? false : 1500 }); }
export function useStudentMutations(id: string) {
  const client = useQueryClient(); const refresh = async () => { await client.invalidateQueries({ queryKey: studentKeys.all(id) }); await client.invalidateQueries({ queryKey: ["institution", id, "setup-status"] }); };
  return { create: useMutation({ mutationFn: (input: StudentInput) => api.createStudent(id, input), onSuccess: refresh }), update: useMutation({ mutationFn: ({ studentId, input }: { studentId: string; input: StudentUpdate }) => api.updateStudent(id, studentId, input), onSuccess: refresh }), leave: useMutation({ mutationFn: ({ studentId, leftOn, reason }: { studentId: string; leftOn: string; reason: string }) => api.markStudentLeft(id, studentId, { leftOn, reason }), onSuccess: refresh }), import: useMutation({ mutationFn: (file: File) => api.importStudents(id, file) }) };
}
