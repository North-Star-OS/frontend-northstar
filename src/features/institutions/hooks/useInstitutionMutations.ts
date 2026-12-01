import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createInstitution, deleteInstitution, replacePrincipal, resendPrincipalInvite, updateInstitution, updateInstitutionStatus } from "../api/institutions.api";
import { institutionsKeys } from "../api/institutions.keys";
import type { UpdateInstitutionInput } from "../types";

export function useCreateInstitution() {
  const client = useQueryClient();
  return useMutation({ mutationFn: createInstitution, onSuccess: () => client.invalidateQueries({ queryKey: institutionsKeys.all }) });
}

export function useUpdateInstitution(id: string) {
  const client = useQueryClient();
  return useMutation({ mutationFn: (input: UpdateInstitutionInput) => updateInstitution(id, input), onSuccess: (institution) => {
    client.setQueryData(institutionsKeys.detail(id), institution);
    return client.invalidateQueries({ queryKey: institutionsKeys.all });
  } });
}

export function useUpdateInstitutionStatus(id: string) {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ status, reason }: { status: "active" | "suspended"; reason?: string }) => updateInstitutionStatus(id, status, reason), onSuccess: (institution) => {
    client.setQueryData(institutionsKeys.detail(id), institution);
    return client.invalidateQueries({ queryKey: institutionsKeys.all });
  } });
}

export function useDeleteInstitution(id: string) {
  const client = useQueryClient();
  return useMutation({ mutationFn: () => deleteInstitution(id), onSuccess: () => client.invalidateQueries({ queryKey: institutionsKeys.all }) });
}

export function useResendPrincipalInvite(id: string) {
  return useMutation({ mutationFn: () => resendPrincipalInvite(id) });
}

export function useReplacePrincipal(id: string) {
  const client = useQueryClient();
  return useMutation({ mutationFn: (input: { name: string; email: string; phone?: string }) => replacePrincipal(id, input), onSuccess: () => client.invalidateQueries({ queryKey: institutionsKeys.detail(id) }) });
}
