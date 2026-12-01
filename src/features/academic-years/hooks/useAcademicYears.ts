import { useQuery } from "@tanstack/react-query";
import { getAcademicYears } from "../api/academicYears.api";
import type { AcademicYearFilters } from "../api/academicYears.api";
import { academicYearKeys } from "../api/academicYears.keys";

const contextFilters: AcademicYearFilters = { page: 1, limit: 100 };

export function useAcademicYears(institutionId: string, enabled: boolean, filters: AcademicYearFilters = contextFilters) {
  return useQuery({
    queryKey: academicYearKeys.list(institutionId, filters),
    queryFn: () => getAcademicYears(institutionId, filters),
    enabled: enabled && Boolean(institutionId),
  });
}
