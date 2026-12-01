import type { AcademicYear } from "../types";

export const academicYearKeys = {
  all: (institutionId: string) =>
    ["institution", institutionId, "academic-years"] as const,
  list: (institutionId: string, filters: object = {}) =>
    [...academicYearKeys.all(institutionId), "list", filters] as const,
  detail: (institutionId: string, yearId: string) =>
    [...academicYearKeys.all(institutionId), "detail", yearId] as const,
};

export type AcademicYearList = {
  data: AcademicYear[];
  meta: { page: number; limit: number; total: number };
};
