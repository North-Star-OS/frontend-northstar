import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createUser, deleteUser, resendUserInvite, setUserActive, updateUser } from "../api/users.api";
import { usersKeys } from "../api/users.keys";
import type { UserInput } from "../types";

export function useCreateUser(institutionId: string) { const client = useQueryClient(); return useMutation({ mutationFn: (input: UserInput) => createUser(institutionId, input), onSuccess: () => client.invalidateQueries({ queryKey: [...usersKeys.all, institutionId] }) }); }
export function useUpdateUser(institutionId: string, userId: string) { const client = useQueryClient(); return useMutation({ mutationFn: (input: { name?: string; phone?: string | null; roleId?: string }) => updateUser(institutionId, userId, input), onSuccess: (user) => { client.setQueryData(usersKeys.detail(institutionId, userId), user); return client.invalidateQueries({ queryKey: [...usersKeys.all, institutionId] }); } }); }
export function useSetUserActive(institutionId: string, userId: string) { const client = useQueryClient(); return useMutation({ mutationFn: (active: boolean) => setUserActive(institutionId, userId, active), onSuccess: () => client.invalidateQueries({ queryKey: [...usersKeys.all, institutionId] }) }); }
export function useResendUserInvite(institutionId: string, userId: string) { const client = useQueryClient(); return useMutation({ mutationFn: () => resendUserInvite(institutionId, userId), onSuccess: () => client.invalidateQueries({ queryKey: [...usersKeys.all, institutionId] }) }); }
export function useDeleteUser(institutionId: string, userId: string) { const client = useQueryClient(); return useMutation({ mutationFn: () => deleteUser(institutionId, userId), onSuccess: () => { client.removeQueries({ queryKey: usersKeys.detail(institutionId, userId) }); return client.invalidateQueries({ queryKey: [...usersKeys.all, institutionId] }); } }); }
