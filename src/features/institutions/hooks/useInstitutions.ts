import { useQuery } from "@tanstack/react-query";
import {
  getInstitutions,
  type InstitutionListParams,
} from "../api/institutions.api";
import { institutionsKeys } from "../api/institutions.keys";

export function useInstitutions(params: InstitutionListParams) {
  return useQuery({
    queryKey: institutionsKeys.list(params),
    queryFn: () => getInstitutions(params),
  });
}
