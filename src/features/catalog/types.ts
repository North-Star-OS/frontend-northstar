export type RecordStatus = "active" | "inactive";
export type Department = { id: string; institutionId: string; name: string; code: string; hodTeacherId: string | null; status: RecordStatus; createdAt: string; updatedAt: string };
export type SubjectType = "theory" | "practical" | "language";
export type Subject = { id: string; institutionId: string; code: string; name: string; type: SubjectType; departmentId: string | null; status: RecordStatus; createdAt: string; updatedAt: string };
export type CatalogFilters = { page: number; limit: number; q?: string; status?: RecordStatus; type?: SubjectType; departmentId?: string };
