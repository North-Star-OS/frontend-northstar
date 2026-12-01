export type Guardian = { name: string; relation: string; phone?: string | null; email?: string | null };
export type Gender = "male" | "female" | "other";
export type Student = { id: string; admissionNo: string; name: string; dob: string; gender: Gender; admissionDate: string; guardians?: Guardian[]; address?: unknown; status: "active" | "alumni" | "left"; leftOn?: string | null };
export type StudentFilters = { page: number; limit: number; q?: string; status?: Student["status"] };
export type StudentInput = Pick<Student, "admissionNo" | "name" | "dob" | "gender" | "admissionDate"> & { guardians: Guardian[]; address?: unknown };
export type StudentUpdate = Partial<Omit<StudentInput, "admissionNo">>;
export type ImportStatus = { jobId: string; status: "waiting" | "active" | "completed" | "failed"; progress?: number; result?: { created?: number; skipped?: number; invalid?: Array<{ row: number; errors: string[]; values?: Record<string, string> }> } | null; failedReason?: string };
