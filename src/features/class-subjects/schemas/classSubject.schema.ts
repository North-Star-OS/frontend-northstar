import { z } from "zod";
const id = z.string().regex(/^[a-f\d]{24}$/i, "Choose a valid record.");
const mutable = { teacherIds: z.array(id), periodsPerWeek: z.number().int().min(1, "Periods per week must be at least one."), isElective: z.boolean() };
export const assignmentCreateSchema = z.object({ subjectId: id, ...mutable }).strict();
export const assignmentUpdateSchema = z.object(mutable).partial().strict().refine((value) => Object.keys(value).length > 0, "Change at least one field.");
export const assignmentCopySchema = z.object({ fromClassId: id }).strict();
