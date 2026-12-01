import { z } from "zod";

const code = z.string().trim().min(1, "Enter a code.").max(40, "Code must be 40 characters or fewer.").transform((value) => value.toUpperCase());
const name = z.string().trim().min(1, "Enter a name.").max(120, "Name must be 120 characters or fewer.");
const status = z.enum(["active", "inactive"]);

export const departmentCreateSchema = z.object({ name, code }).strict();
export const departmentUpdateSchema = z.object({ name, code, status }).partial().strict().refine((value) => Object.keys(value).length > 0, "Change at least one field.");
export const subjectCreateSchema = z.object({
  name,
  code,
  type: z.enum(["theory", "practical", "language"]),
  departmentId: z.string().regex(/^[a-f\d]{24}$/i, "Choose a valid department.").nullable(),
}).strict();
export const subjectUpdateSchema = subjectCreateSchema.extend({ status }).strict().partial().refine((value) => Object.keys(value).length > 0, "Change at least one field.");
