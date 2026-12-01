import { academicYearSchema } from "./academicYear.schema";

describe("academic year form validation", () => {
  const valid = { name: "2027–28", startDate: "2027-04-01", endDate: "2028-03-31" };

  it("accepts a valid date range and trims the name", () => {
    expect(academicYearSchema.parse({ ...valid, name: "  2027–28  " }).name).toBe("2027–28");
  });

  it("rejects an end date that is not after the start date", () => {
    expect(academicYearSchema.safeParse({ ...valid, endDate: valid.startDate }).success).toBe(false);
    expect(academicYearSchema.safeParse({ ...valid, endDate: "2027-03-31" }).success).toBe(false);
  });

  it("rejects malformed dates and empty names", () => {
    expect(academicYearSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(academicYearSchema.safeParse({ ...valid, startDate: "2027-02-30" }).success).toBe(false);
  });
});
