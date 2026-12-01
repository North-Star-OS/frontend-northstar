import { Chip } from "@mui/material";

const statusStyles: Record<
  string,
  { label: string; color: "success" | "warning" | "error" | "default" }
> = {
  active: { label: "Active", color: "success" },
  invited: { label: "Invited", color: "warning" },
  suspended: { label: "Suspended", color: "error" },
  deleted: { label: "Deleted", color: "default" },
};

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const config = statusStyles[normalized] ?? {
    label: status,
    color: "default" as const,
  };
  const background = {
    success: "success.light",
    warning: "warning.light",
    error: "error.light",
    default: "action.hover",
  }[config.color];
  const foreground = {
    success: "success.dark",
    warning: "warning.dark",
    error: "error.dark",
    default: "text.secondary",
  }[config.color];
  return (
    <Chip
      size="small"
      label={config.label}
      color={config.color}
      variant="filled"
      sx={{
        height: 23,
        border: 0,
        bgcolor: background,
        color: foreground,
        "& .MuiChip-label": { px: 1, fontSize: 11 },
      }}
    />
  );
}
