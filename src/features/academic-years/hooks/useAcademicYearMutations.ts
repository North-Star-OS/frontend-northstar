import { useMutation, useQueryClient } from "@tanstack/react-query";
import { activateAcademicYear, closeAcademicYear, createAcademicYear, deleteAcademicYear, updateAcademicYear } from "../api/academicYears.api";
import type { AcademicYear } from "../types";
import { academicYearKeys } from "../api/academicYears.keys";

type YearFields = Pick<AcademicYear, "name" | "startDate" | "endDate">;

export function useAcademicYearMutations(institutionId: string) {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: academicYearKeys.all(institutionId) });
  return {
    create: useMutation({ mutationFn: (input: YearFields) => createAcademicYear(institutionId, input), onSuccess: refresh }),
    update: useMutation({ mutationFn: ({ yearId, input }: { yearId: string; input: Partial<YearFields> }) => updateAcademicYear(institutionId, yearId, input), onSuccess: refresh }),
    remove: useMutation({ mutationFn: (yearId: string) => deleteAcademicYear(institutionId, yearId), onSuccess: refresh }),
    activate: useMutation({ mutationFn: (yearId: string) => activateAcademicYear(institutionId, yearId), onSuccess: refresh }),
    close: useMutation({ mutationFn: (yearId: string) => closeAcademicYear(institutionId, yearId), onSuccess: refresh }),
  };
}
