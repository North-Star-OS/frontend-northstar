import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/teachingAssignments.api";

export const teachingAssignmentKey = (institutionId: string, yearId: string) =>
  ["institution", institutionId, "teaching-assignments", yearId] as const;

export function useTeachingAssignments(institutionId: string, yearId: string) {
  return useQuery({
    queryKey: teachingAssignmentKey(institutionId, yearId),
    queryFn: () => api.getTeachingAssignments(institutionId, yearId),
    enabled: Boolean(institutionId && yearId),
  });
}

export function useSaveTeachingAssignments(institutionId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: api.TeachingAssignmentsInput) =>
      api.saveTeachingAssignments(institutionId, input),
    onSuccess: async (_result, input) => {
      await Promise.all([
        client.invalidateQueries({
          queryKey: ["institution", institutionId, "teaching-assignments"],
        }),
        client.invalidateQueries({
          queryKey: ["institution", institutionId, "classes"],
        }),
        client.invalidateQueries({
          queryKey: ["institution", institutionId, "class-subjects"],
        }),
        client.invalidateQueries({
          queryKey: ["institution", institutionId, "setup-status"],
        }),
        client.invalidateQueries({
          queryKey: ["institution", institutionId, "academic-years"],
        }),
        client.invalidateQueries({
          queryKey: teachingAssignmentKey(institutionId, input.academicYearId),
        }),
      ]);
    },
  });
}
