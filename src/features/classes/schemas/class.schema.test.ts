import { classCopySchema, classCreateSchema, classUpdateSchema } from "./class.schema";

describe("class validation", () => {
  const valid = { academicYearId: "65a000000000000000000001", name: "Grade 8", section: "A", term: 0, level: "Middle", capacity: 40, departmentId: null, classTeacherId: null, coTeacherIds: [], room: null };
  it("requires a year and validates class limits", () => {
    expect(classCreateSchema.safeParse(valid).success).toBe(true);
    expect(classCreateSchema.safeParse({ ...valid, name: "" }).success).toBe(false);
    expect(classCreateSchema.safeParse({ ...valid, capacity: 0 }).success).toBe(false);
  });
  it("does not allow changing the year or term on update", () => {
    expect(classUpdateSchema.safeParse({ name: "Grade 9" }).success).toBe(true);
    expect(classUpdateSchema.safeParse({ academicYearId: valid.academicYearId }).success).toBe(false);
  });
  it("requires different source and target years for copy", () => {
    expect(classCopySchema.safeParse({ fromYearId: valid.academicYearId, toYearId: "65a000000000000000000002" }).success).toBe(true);
    expect(classCopySchema.safeParse({ fromYearId: valid.academicYearId, toYearId: valid.academicYearId }).success).toBe(false);
  });
});
