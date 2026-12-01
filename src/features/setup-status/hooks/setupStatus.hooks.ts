import { useQuery } from "@tanstack/react-query";
import { getSetupStatus } from "../api/setupStatus.api";
export const setupStatusKey = (institutionId: string, yearId: string, term?: number) => ["institution", institutionId, "setup-status", yearId, term] as const;
export function useSetupStatus(institutionId: string, yearId: string, term: number | undefined, enabled: boolean) { return useQuery({ queryKey: setupStatusKey(institutionId, yearId, term), queryFn: () => getSetupStatus(institutionId, yearId, term), enabled: enabled && Boolean(institutionId && yearId) }); }
