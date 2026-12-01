import type { ReactNode } from "react";
import { Stack, Typography } from "@mui/material";

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Stack component="section" spacing={2.5}>
      <Stack spacing={0.5}>
        <Typography variant="h3">{title}</Typography>
        {description && (
          <Typography color="text.secondary" variant="body2">
            {description}
          </Typography>
        )}
      </Stack>
      {children}
    </Stack>
  );
}
