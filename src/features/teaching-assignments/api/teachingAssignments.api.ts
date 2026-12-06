import { apiRequest } from "@/shared/api/client";

export type TeachingAssignmentClass = {
  id: string;
  name: string;
  section: string;
  level: string;
  term: number;
  classTeacherId: string | null;
  classTeacher: {
    id: string;
    name: string;
    employeeNo: string;
    status: string;
  } | null;
  coTeacherIds: string[];
  status: "active" | "archived";
};

export type TeachingAssignmentTeacher = {
  id: string;
  name: string;
  employeeNo: string;
  status: string;
};

export type TeachingSubjectAssignment = {
  id: string;
  classId: string;
  subject: {
    id: string;
    code: string;
    name: string;
    type: string;
    status: string;
  };
  teacherIds: TeachingAssignmentTeacher[];
  periodsPerWeek: number;
  isElective: boolean;
};

export type TeachingAssignments = {
  academicYearId: string;
  academicYearName: string;
  academicYearStatus: "draft" | "active" | "closed";
  classes: TeachingAssignmentClass[];
  subjectAssignments: TeachingSubjectAssignment[];
};

export type TeachingAssignmentsInput = {
  academicYearId: string;
  classTeacherChanges: Array<{
    classId: string;
    classTeacherId: string | null;
  }>;
  subjectChanges: Array<
    | {
        action: "upsert";
        classId: string;
        subjectId: string;
        teacherIds: string[];
        periodsPerWeek: number;
        isElective: boolean;
      }
    | { action: "remove"; classId: string; subjectId: string }
  >;
};

export type TeachingAssignmentsSaveResult = {
  academicYearId: string;
  updatedClassIds: string[];
  subjectAssignments: Array<{
    classId: string;
    subjectId: string;
    id: string;
    action: "created" | "updated";
  }>;
  removedSubjectAssignments: Array<{ classId: string; subjectId: string }>;
};

const base = (institutionId: string) =>
  `/institutions/${institutionId}/teaching-assignments`;

export const getTeachingAssignments = (
  institutionId: string,
  academicYearId: string,
) => {
  const query = new URLSearchParams({ academicYearId });
  return apiRequest<TeachingAssignments>(`${base(institutionId)}?${query}`);
};

export const saveTeachingAssignments = (
  institutionId: string,
  input: TeachingAssignmentsInput,
) =>
  apiRequest<TeachingAssignmentsSaveResult>(`${base(institutionId)}/bulk`, {
    method: "POST",
    body: JSON.stringify(input),
  });
