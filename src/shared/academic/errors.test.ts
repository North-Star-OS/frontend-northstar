import { ApiError } from "@/shared/api/ApiError";
import { getAcademicErrorMessage } from "./errors";

describe("academic error messages", () => {
  it("explains academic-year conflicts and read-only state", () => {
    expect(getAcademicErrorMessage(new ApiError("conflict", 409, "YEAR_OVERLAP", {}))).toMatch(/overlap another academic year/);
    expect(getAcademicErrorMessage(new ApiError("closed", 409, "YEAR_CLOSED", {}))).toMatch(/read-only/);
  });

  it("includes backend blocker details for guarded operations", () => {
    const error = new ApiError("blocked", 409, "CLOSE_BLOCKED", { blockers: [{ code: "ACTIVE_ENROLLMENTS", message: "Active enrollments have no result", count: 4 }] });
    expect(getAcademicErrorMessage(error)).toContain("Active enrollments have no result (4)");
  });

  it("maps teacher and enrollment errors to actions", () => {
    expect(getAcademicErrorMessage(new ApiError("assigned", 409, "TEACHER_ASSIGNED", {}))).toMatch(/Remove this teacher’s assignments/);
    expect(getAcademicErrorMessage(new ApiError("locked", 409, "RESULT_LOCKED", {}))).toMatch(/Withdraw that enrollment first/);
  });
});
