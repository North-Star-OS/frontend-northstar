import { apiRequest } from "@/shared/api/client";
import type { SetupStatus } from "../types";
export const getSetupStatus = (institutionId: string, yearId: string, term?: number) => { const params = new URLSearchParams({ academicYearId: yearId }); if (term !== undefined) params.set("term", String(term)); return apiRequest<SetupStatus>(`/institutions/${institutionId}/setup-status?${params}`); };
