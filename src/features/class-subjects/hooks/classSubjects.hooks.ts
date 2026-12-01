import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/classSubjects.api";
import type { AssignmentInput, AssignmentUpdate } from "../types";

export const classSubjectKeys = {
  list: (institutionId: string, classId: string) => ["institution", institutionId, "class-subjects", classId] as const,
};
export function useClassSubjects(institutionId: string, classId: string, enabled: boolean) {
  return useQuery({ queryKey: classSubjectKeys.list(institutionId, classId), queryFn: () => api.getClassSubjects(institutionId, classId), enabled: enabled && Boolean(institutionId && classId) });
}
export function useClassSubjectMutations(institutionId: string, classId: string) {
  const client = useQueryClient();
  const refresh = async () => {
    await client.invalidateQueries({ queryKey: classSubjectKeys.list(institutionId, classId) });
    await client.invalidateQueries({ queryKey: ["institution", institutionId, "setup-status"] });
  };
  return {
    create: useMutation({ mutationFn: (input: AssignmentInput) => api.createClassSubject(institutionId, classId, input), onSuccess: refresh }),
    copy: useMutation({ mutationFn: (sourceClassId: string) => api.copyClassSubjects(institutionId, classId, sourceClassId), onSuccess: refresh }),
    update: useMutation({ mutationFn: ({ assignmentId, input }: { assignmentId: string; input: AssignmentUpdate }) => api.updateClassSubject(institutionId, assignmentId, input), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (assignmentId: string) => api.deleteClassSubject(institutionId, assignmentId), onSuccess: refresh }),
  };
}
