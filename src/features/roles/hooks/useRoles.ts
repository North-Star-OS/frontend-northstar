import { useQuery } from "@tanstack/react-query";
import { getRoles } from "../api/roles.api";
import { rolesKeys } from "../api/roles.keys";

export function useRoles(institutionId: string, params: { page: number; limit: number; q?: string }, enabled = true) {
  return useQuery({ queryKey: rolesKeys.list(institutionId, params), queryFn: () => getRoles({ institutionId, ...params }), enabled: Boolean(institutionId) && enabled });
}
