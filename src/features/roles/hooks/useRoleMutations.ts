import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createRole, deleteRole, updateRole } from "../api/roles.api";
import { rolesKeys } from "../api/roles.keys";
import type { RoleInput } from "../types";

export function useCreateRole(institutionId: string) { const client = useQueryClient(); return useMutation({ mutationFn: (input: RoleInput) => createRole(institutionId, input), onSuccess: () => client.invalidateQueries({ queryKey: [...rolesKeys.all, institutionId] }) }); }
export function useUpdateRole(institutionId: string, roleId: string) { const client = useQueryClient(); return useMutation({ mutationFn: (input: RoleInput) => updateRole(institutionId, roleId, input), onSuccess: (role) => { client.setQueryData(rolesKeys.detail(institutionId, roleId), role); return client.invalidateQueries({ queryKey: [...rolesKeys.all, institutionId] }); } }); }
export function useDeleteRole(institutionId: string, roleId: string) { const client = useQueryClient(); return useMutation({ mutationFn: () => deleteRole(institutionId, roleId), onSuccess: () => client.invalidateQueries({ queryKey: [...rolesKeys.all, institutionId] }) }); }
