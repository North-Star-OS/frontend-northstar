import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api/classes.api";
import type { ClassFilters, ClassInput, ClassUpdate } from "../types";

export const classKeys = {
  all: (id: string) => ["institution", id, "classes"] as const,
  list: (id: string, filters: ClassFilters) => [...classKeys.all(id), "list", filters] as const,
  detail: (id: string, classId: string) => [...classKeys.all(id), "detail", classId] as const,
};
export function useClasses(id: string, filters: ClassFilters | undefined, enabled: boolean) {
  return useQuery({ queryKey: [...classKeys.all(id), "list", filters], queryFn: () => api.getClasses(id, filters!), enabled: enabled && Boolean(id && filters?.academicYearId) });
}
export function useClass(id: string, classId: string, enabled: boolean) {
  return useQuery({ queryKey: classKeys.detail(id, classId), queryFn: () => api.getClass(id, classId), enabled: enabled && Boolean(id && classId) });
}
export function useClassMutations(id: string, classId = "") {
  const client = useQueryClient();
  const refresh = async () => { await client.invalidateQueries({ queryKey: classKeys.all(id) }); await client.invalidateQueries({ queryKey: ["institution", id, "setup-status"] }); };
  return {
    create: useMutation({ mutationFn: (input: ClassInput) => api.createClass(id, input), onSuccess: refresh }),
    update: useMutation({ mutationFn: ({ targetClassId, input }: { targetClassId: string; input: ClassUpdate }) => api.updateClass(id, targetClassId || classId, input), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (targetClassId: string) => api.deleteClass(id, targetClassId || classId), onSuccess: refresh }),
    copy: useMutation({ mutationFn: ({ fromYearId, toYearId }: { fromYearId: string; toYearId: string }) => api.copyClasses(id, fromYearId, toYearId), onSuccess: refresh }),
  };
}
