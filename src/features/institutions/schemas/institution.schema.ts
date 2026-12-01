import { z } from "zod";

const optionalEmail = z.string().email("Enter a valid email address").or(z.literal(""));
export const createInstitutionSchema = z.object({
  name: z.string().trim().min(1, "Enter an institution name").max(150),
  code: z.string().trim().min(1, "Enter an institution code").max(50),
  type: z.enum(["school", "college"], { error: "Choose an institution type" }),
  email: optionalEmail,
  phone: z.string().max(40, "Use no more than 40 characters"),
  principalName: z.string().trim().min(1, "Enter the principal’s name").max(150),
  principalEmail: z.email("Enter a valid email address"),
  principalPhone: z.string().max(40, "Use no more than 40 characters"),
});
export const editInstitutionSchema = z.object({
  name: z.string().trim().min(1, "Enter an institution name").max(150),
  type: z.enum(["school", "college"]),
  email: optionalEmail,
  phone: z.string().max(40, "Use no more than 40 characters"),
});
