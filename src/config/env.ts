import { z } from "zod";

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().trim().startsWith("/").default("/api/v1"),
});

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
  throw new Error(
    `Invalid frontend environment: ${parsedEnv.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ")}`,
  );
}

export const env = parsedEnv.data;
