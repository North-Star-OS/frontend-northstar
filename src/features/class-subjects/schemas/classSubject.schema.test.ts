import { assignmentCopySchema, assignmentCreateSchema, assignmentUpdateSchema } from "./classSubject.schema";

describe("class subject assignment validation", () => {
  const subjectId = "65a000000000000000000301";
  it("requires a subject and at least one period when creating", () => {
    expect(assignmentCreateSchema.safeParse({ subjectId, teacherIds: [], periodsPerWeek: 1, isElective: false }).success).toBe(true);
    expect(assignmentCreateSchema.safeParse({ subjectId, teacherIds: [], periodsPerWeek: 0, isElective: false }).success).toBe(false);
  });
  it("does not accept subject changes while editing", () => {
    expect(assignmentUpdateSchema.safeParse({ teacherIds: [], periodsPerWeek: 4 }).success).toBe(true);
    expect(assignmentUpdateSchema.safeParse({ subjectId }).success).toBe(false);
  });
  it("validates the source class ID for copy", () => {
    expect(assignmentCopySchema.safeParse({ fromClassId: subjectId }).success).toBe(true);
    expect(assignmentCopySchema.safeParse({ fromClassId: "other" }).success).toBe(false);
  });
});
