import { useQuery } from "@tanstack/react-query";
import { getInstitution } from "../api/institutions.api";
import { institutionsKeys } from "../api/institutions.keys";

export function useInstitution(id: string) {
  return useQuery({ queryKey: institutionsKeys.detail(id), queryFn: () => getInstitution(id), enabled: Boolean(id) });
}
