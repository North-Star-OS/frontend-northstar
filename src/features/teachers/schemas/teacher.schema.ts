import { z } from "zod";

export const teacherSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120, "Name must be 120 characters or fewer."),
  email: z.email("Enter a valid email address.").max(254, "Email must be 254 characters or fewer."),
  phone: z.string().max(40, "Phone must be 40 characters or fewer."),
  employeeNo: z.string().trim().min(1, "Enter an employee number.").max(50, "Employee number must be 50 characters or fewer."),
  departmentId: z.string().regex(/^[a-f\d]{24}$/i).or(z.literal("")).optional(),
  joiningDate: z.string().date("Choose a valid joining date."),
});
export type TeacherFormValues = z.infer<typeof teacherSchema>;
