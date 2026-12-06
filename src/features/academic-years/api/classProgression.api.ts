import { apiRequest } from "@/shared/api/client";

export type ClassProgression = { levels: string[]; finalLevel: string | null };
export const getClassProgression = (institutionId: string) => apiRequest<ClassProgression>(`/institutions/${institutionId}/class-progression`);
export const saveClassProgression = (institutionId: string, levels: string[]) => apiRequest<ClassProgression>(`/institutions/${institutionId}/class-progression`, { method: "PUT", body: JSON.stringify({ levels }) });
