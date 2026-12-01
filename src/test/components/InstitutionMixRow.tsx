import { Box, Stack, Typography } from "@mui/material";

export function InstitutionMixRow({
  label,
  active,
  suspended,
}: {
  label: string;
  active: number;
  suspended: number;
}) {
  const total = active + suspended;
  const activeWidth = total === 0 ? 0 : (active / total) * 100;
  const suspendedWidth = total === 0 ? 0 : (suspended / total) * 100;

  return (
    <Stack spacing={1}>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center" }}
      >
        <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{label}</Typography>
        <Typography color="text.secondary" sx={{ fontSize: 11 }}>
          {total} institutions
        </Typography>
      </Stack>
      <Box
        aria-label={`${label}: ${active} active, ${suspended} suspended`}
        role="img"
        sx={{
          display: "flex",
          width: "100%",
          height: 9,
          overflow: "hidden",
          borderRadius: 99,
          bgcolor: "action.hover",
        }}
      >
        <Box sx={{ width: `${activeWidth}%`, bgcolor: "success.main" }} />
        <Box sx={{ width: `${suspendedWidth}%`, bgcolor: "warning.main" }} />
      </Box>
      <Stack direction="row" spacing={1.5}>
        <Typography color="success.main" sx={{ fontSize: 10 }}>
          {active} active
        </Typography>
        <Typography color="warning.main" sx={{ fontSize: 10 }}>
          {suspended} suspended
        </Typography>
      </Stack>
    </Stack>
  );
}
