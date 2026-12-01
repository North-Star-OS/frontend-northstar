import { z } from "zod";

export const loginSchema = z.object({ email: z.email("Enter a valid email address"), password: z.string().min(1, "Enter your password") });
export const forgotPasswordSchema = z.object({ email: z.email("Enter a valid email address") });
export const passwordSchema = z.string().min(10, "Use at least 10 characters").max(72, "Use no more than 72 characters");
export const newPasswordSchema = z.object({ password: passwordSchema, confirmPassword: z.string() }).refine((values) => values.password === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
export const acceptInviteSchema = newPasswordSchema;
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1, "Enter your current password").max(72), password: passwordSchema, confirmPassword: z.string() }).refine((values) => values.password === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
