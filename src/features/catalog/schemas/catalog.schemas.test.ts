import { departmentCreateSchema, departmentUpdateSchema, subjectCreateSchema } from "./catalog.schemas";

describe("department and subject validation", () => {
  it("normalises codes and accepts backend limits", () => {
    expect(departmentCreateSchema.parse({ name: " Science ", code: " sci " })).toEqual({ name: "Science", code: "SCI" });
  });

  it("requires at least one department update field", () => {
    expect(departmentUpdateSchema.safeParse({}).success).toBe(false);
    expect(departmentUpdateSchema.safeParse({ status: "inactive" }).success).toBe(true);
  });

  it("accepts nullable department assignment and rejects malformed IDs", () => {
    const base = { code: "BIO", name: "Biology", type: "theory" as const };
    expect(subjectCreateSchema.safeParse({ ...base, departmentId: null }).success).toBe(true);
    expect(subjectCreateSchema.safeParse({ ...base, departmentId: "not-an-id" }).success).toBe(false);
  });
});
