import type { ReactNode } from "react";
import { Box, Breadcrumbs, Link, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";

export type BreadcrumbItem = { label: string; to?: string };

export function PageHeader({
  title,
  subtitle,
  breadcrumbs = [],
  action,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  action?: ReactNode;
}) {
  return (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      sx={{
        justifyContent: "space-between",
        alignItems: { xs: "stretch", sm: "flex-end" },
        gap: 2,
      }}
    >
      <Box>
        {breadcrumbs.length > 0 && (
          <Breadcrumbs aria-label="Breadcrumb" sx={{ mb: 1, fontSize: 12 }}>
            {breadcrumbs.map((item, index) =>
              item.to ? (
                <Link
                  key={`${item.label}-${index}`}
                  component={RouterLink}
                  underline="hover"
                  color="inherit"
                  to={item.to}
                >
                  {item.label}
                </Link>
              ) : (
                <Typography
                  key={`${item.label}-${index}`}
                  color="text.secondary"
                  sx={{ fontSize: 12 }}
                >
                  {item.label}
                </Typography>
              ),
            )}
          </Breadcrumbs>
        )}
        <Typography component="h1" variant="h1">
          {title}
        </Typography>
        {subtitle && (
          <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Stack>
  );
}
