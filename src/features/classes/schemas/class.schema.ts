import { z } from "zod";

const id = z.string().regex(/^[a-f\d]{24}$/i, "Choose a valid record.");
const classFields = {
  name: z.string().trim().min(1, "Enter a class name.").max(100, "Class name must be 100 characters or fewer."),
  section: z.string().trim().max(50, "Section must be 50 characters or fewer."),
  level: z.string().trim().min(1, "Enter a level.").max(80, "Level must be 80 characters or fewer."),
  capacity: z.number().int("Capacity must be a whole number.").min(1, "Capacity must be at least one."),
  departmentId: id.nullable(),
  classTeacherId: id.nullable(),
  coTeacherIds: z.array(id),
  room: z.string().max(80, "Room must be 80 characters or fewer.").nullable(),
};
export const classCreateSchema = z.object({ ...classFields, academicYearId: id, term: z.number().int().min(0) }).strict();
export const classUpdateSchema = z.object({ ...classFields, status: z.enum(["active", "archived"]) }).partial().strict().refine((value) => Object.keys(value).length > 0, "Change at least one field.");
export const classCopySchema = z.object({ fromYearId: id, toYearId: id }).strict().refine((value) => value.fromYearId !== value.toYearId, { path: ["toYearId"], message: "Choose a different target year." });
