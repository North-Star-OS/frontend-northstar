export type AcademicYearStatus = "draft" | "active" | "closed";

export type AcademicYear = {
  id: string;
  institutionId: string;
  name: string;
  startDate: string;
  endDate: string;
  status: AcademicYearStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
};
