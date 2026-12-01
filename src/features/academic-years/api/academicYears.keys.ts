import type { AcademicYear } from "../types";

export const academicYearKeys = {
  all: (institutionId: string) =>
    ["institution", institutionId, "academic-years"] as const,
  list: (institutionId: string) =>
    [...academicYearKeys.all(institutionId), "list"] as const,
};

export type AcademicYearList = {
  data: AcademicYear[];
  meta: { page: number; limit: number; total: number };
};
