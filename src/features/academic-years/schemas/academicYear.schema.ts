import { z } from "zod";

export const academicYearSchema = z.object({
  name: z.string().trim().min(1, "Enter an academic year name.").max(100, "Name must be 100 characters or fewer."),
  startDate: z.string().date("Choose a valid start date."),
  endDate: z.string().date("Choose a valid end date."),
}).refine((value) => value.endDate > value.startDate, { path: ["endDate"], message: "End date must be after start date." });

export type AcademicYearFormValues = z.infer<typeof academicYearSchema>;
