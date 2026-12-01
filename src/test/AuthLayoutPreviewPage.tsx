import { Paper, Stack, Typography } from "@mui/material";
import { AuthLayout } from "@/app/layouts/AuthLayout";

export function AuthLayoutPreviewPage() {
  return (
    <AuthLayout>
      <Stack spacing={2.5}>
        <Stack spacing={0.75}>
          <Typography
            color="primary.main"
            variant="overline"
            sx={{ fontWeight: 700 }}
          >
            Your workspace
          </Typography>
          <Typography component="h1" variant="h1">
            Sign in to Northstar
          </Typography>
          <Typography color="text.secondary">
            Your account gives you access to the tools for your institution.
          </Typography>
        </Stack>
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography variant="h3">
            A focused space for your school day
          </Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75 }}>
            The sign-in form will be connected in the authentication story.
          </Typography>
        </Paper>
      </Stack>
    </AuthLayout>
  );
}
