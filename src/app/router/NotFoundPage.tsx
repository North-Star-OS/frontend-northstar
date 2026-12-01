import { Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router";

export function NotFoundPage() {
  return (
    <Stack
      spacing={1.5}
      sx={{
        minHeight: "65vh",
        textAlign: "center",
        px: 2,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Typography
        color="primary.main"
        sx={{ fontWeight: 700 }}
        variant="overline"
      >
        404 · Page not found
      </Typography>
      <Typography variant="h1">We can’t find that page</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 420 }}>
        The link may be outdated, or the page may have moved.
      </Typography>
      <Button
        component={RouterLink}
        to="/admin"
        variant="contained"
        sx={{ mt: 1 }}
      >
        Go to overview
      </Button>
    </Stack>
  );
}
