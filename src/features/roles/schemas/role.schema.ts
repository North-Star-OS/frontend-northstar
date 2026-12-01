import { z } from "zod";

export const roleSchema = z.object({ name: z.string().trim().min(1, "Enter a role name").max(100, "Use no more than 100 characters"), description: z.string().max(500, "Use no more than 500 characters"), permissions: z.array(z.string()).min(1, "Select at least one permission") });
