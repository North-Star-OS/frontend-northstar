import { Skeleton, Stack } from "@mui/material";

export function DataTableLoadingOverlay() {
  return (
    <Stack aria-label="Loading records" spacing={1.5} sx={{ p: 2 }}>
      {[0, 1, 2, 3].map((row) => (
        <Skeleton key={row} variant="rounded" height={28} />
      ))}
    </Stack>
  );
}
