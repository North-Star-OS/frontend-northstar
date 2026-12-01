export type ClassStatus = "active" | "archived";
export type SchoolClass = { id: string; institutionId: string; academicYearId: string; name: string; section: string; term: number; level: string; departmentId: string | null; classTeacherId: string | null; coTeacherIds: string[]; capacity: number; activeCount: number; room: string | null; status: ClassStatus; createdAt: string; updatedAt: string };
export type ClassFilters = { academicYearId: string; page: number; limit: number; term?: number; departmentId?: string; status?: ClassStatus; q?: string };
export type ClassInput = { academicYearId: string; name: string; section: string; term: number; level: string; capacity: number; departmentId: string | null; classTeacherId: string | null; coTeacherIds: string[]; room: string | null };
export type ClassUpdate = Partial<Omit<ClassInput, "academicYearId" | "term">> & { status?: ClassStatus };
export type ClassCopyReport = { created: SchoolClass[]; skipped: { classId: string; name: string; section: string; term: number }[]; omittedTeachers: { classId: string; teacherId: string; assignment: "classTeacher" | "coTeacher" }[] };
