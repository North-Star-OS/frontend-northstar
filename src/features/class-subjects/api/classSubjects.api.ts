import { apiRequest } from "@/shared/api/client";
import type { AssignmentCopyReport, AssignmentInput, AssignmentUpdate, ClassSubjectAssignment } from "../types";

const classBase = (institutionId: string, classId: string) => `/institutions/${institutionId}/classes/${classId}/subjects`;
export const getClassSubjects = (institutionId: string, classId: string) => apiRequest<ClassSubjectAssignment[]>(classBase(institutionId, classId));
export const createClassSubject = (institutionId: string, classId: string, input: AssignmentInput) => apiRequest<ClassSubjectAssignment>(classBase(institutionId, classId), { method: "POST", body: JSON.stringify(input) });
export const copyClassSubjects = (institutionId: string, classId: string, fromClassId: string) => apiRequest<AssignmentCopyReport>(`${classBase(institutionId, classId)}/copy`, { method: "POST", body: JSON.stringify({ fromClassId }) });
export const updateClassSubject = (institutionId: string, assignmentId: string, input: AssignmentUpdate) => apiRequest<ClassSubjectAssignment>(`/institutions/${institutionId}/class-subjects/${assignmentId}`, { method: "PATCH", body: JSON.stringify(input) });
export const deleteClassSubject = (institutionId: string, assignmentId: string) => apiRequest<void>(`/institutions/${institutionId}/class-subjects/${assignmentId}`, { method: "DELETE" });
