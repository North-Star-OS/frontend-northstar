import { useQuery } from "@tanstack/react-query";
import { getAcademicYears } from "../api/academicYears.api";
import { academicYearKeys } from "../api/academicYears.keys";

export function useAcademicYears(institutionId: string, enabled: boolean) {
  return useQuery({
    queryKey: academicYearKeys.list(institutionId),
    queryFn: () => getAcademicYears(institutionId),
    enabled: enabled && Boolean(institutionId),
  });
}
