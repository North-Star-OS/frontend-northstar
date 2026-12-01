import { z } from "zod";

export const createUserSchema = z.object({ name: z.string().trim().min(1, "Enter a name").max(150), email: z.email("Enter a valid email address"), phone: z.string().max(40, "Use no more than 40 characters"), roleId: z.string().min(1, "Choose a role") });
export const updateUserSchema = createUserSchema.omit({ email: true });
