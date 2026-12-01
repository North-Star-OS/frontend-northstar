import { apiRequest } from "@/shared/api/client";
import type { ApiList } from "@/shared/api/types";
import type { AcademicYear } from "../types";

export function getAcademicYears(institutionId: string) {
  const params = new URLSearchParams({ page: "1", limit: "100" });
  return apiRequest<ApiList<AcademicYear>>(
    `/institutions/${institutionId}/academic-years?${params.toString()}`,
  );
}
