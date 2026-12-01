export type TeacherStatus = "active" | "left";
export type Teacher = { id: string; institutionId: string; userId: string; name: string; email: string; userStatus: string; phone: string | null; employeeNo: string; departmentId: string | null; joiningDate: string; status: TeacherStatus; createdAt: string; updatedAt: string; inviteSent?: boolean };
export type TeacherFilters = { page: number; limit: number; q?: string; status?: TeacherStatus; departmentId?: string };
export type TeacherInput = { name: string; email: string; phone?: string | null; employeeNo: string; departmentId?: string | null; joiningDate: string };
export type TeacherUpdate = Partial<Omit<TeacherInput, "email">>;
