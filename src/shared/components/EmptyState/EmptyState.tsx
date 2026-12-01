import type { ReactNode } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import InboxOutlined from "@mui/icons-material/InboxOutlined";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon = <InboxOutlined />,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}) {
  return (
    <Stack
      spacing={1.25}
      sx={{
        minHeight: 230,
        px: 3,
        textAlign: "center",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Box
        sx={{
          color: "text.secondary",
          display: "grid",
          placeItems: "center",
          "& svg": { fontSize: 28 },
        }}
      >
        {icon}
      </Box>
      <Typography variant="h3">{title}</Typography>
      <Typography color="text.secondary" variant="body2" sx={{ maxWidth: 360 }}>
        {description}
      </Typography>
      {actionLabel && onAction && (
        <Button
          onClick={onAction}
          variant="outlined"
          size="small"
          sx={{ mt: 1 }}
        >
          {actionLabel}
        </Button>
      )}
    </Stack>
  );
}
