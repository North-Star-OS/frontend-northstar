import { useQuery } from "@tanstack/react-query";
import { getGrantablePermissions, getRole } from "../api/roles.api";
import { rolesKeys } from "../api/roles.keys";

export function useRole(institutionId: string, roleId: string) { return useQuery({ queryKey: rolesKeys.detail(institutionId, roleId), queryFn: () => getRole(institutionId, roleId), enabled: Boolean(institutionId && roleId) }); }
export function useGrantablePermissions() { return useQuery({ queryKey: rolesKeys.permissions, queryFn: getGrantablePermissions, staleTime: 60_000 }); }
