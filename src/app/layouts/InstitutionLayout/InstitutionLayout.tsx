import type { ReactNode } from "react";
import { Alert, Link } from "@mui/material";
import { Link as RouterLink } from "react-router";

export function InstitutionLayout({
  institutionName,
  children,
}: {
  institutionName: string;
  children: ReactNode;
}) {
  return (
    <>
      <Alert
        severity="info"
        icon={false}
        sx={{
          mb: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
          color: "text.primary",
        }}
      >
        Viewing <strong>{institutionName}</strong>
        <Link component={RouterLink} to="/admin" sx={{ ml: 1 }}>
          Back to platform
        </Link>
      </Alert>
      {children}
    </>
  );
}
