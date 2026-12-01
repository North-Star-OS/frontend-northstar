export type SubjectSummary = { id: string; code: string; name: string; type: string };
export type TeacherSummary = { id: string; name: string; employeeNo: string; status: string; email?: string };
export type SubjectTeacher = SubjectSummary | string;
export type AssignmentTeacher = TeacherSummary | string;
export type ClassSubjectAssignment = { id: string; institutionId: string; academicYearId: string; classId: string; subject: SubjectTeacher; teacherIds: AssignmentTeacher[]; periodsPerWeek: number; isElective: boolean; createdAt: string; updatedAt: string };
export type AssignmentCopyReport = { created: ClassSubjectAssignment[]; skipped: { classSubjectId: string; subjectId: string }[]; omittedTeachers: { classSubjectId: string; teacherId: string }[] };
export type AssignmentInput = { subjectId: string; teacherIds: string[]; periodsPerWeek: number; isElective: boolean };
export type AssignmentUpdate = Partial<Pick<AssignmentInput, "teacherIds" | "periodsPerWeek" | "isElective">>;
