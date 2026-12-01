import { Paper, Stack, Typography } from "@mui/material";
import { InstitutionLayout } from "@/app/layouts/InstitutionLayout";
import { PageHeader } from "@/shared/components/PageHeader";

export function InstitutionLayoutPreviewPage() {
  return (
    <InstitutionLayout institutionName="Cedar Grove School">
      <Stack spacing={2.5}>
        <PageHeader
          title="Institution overview"
          subtitle="Review this institution’s profile and principal access."
          breadcrumbs={[
            { label: "Institutions", to: "/admin/institutions" },
            { label: "Cedar Grove School" },
          ]}
        />
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography variant="h3">Institution workspace</Typography>
          <Typography color="text.secondary" variant="body2" sx={{ mt: 0.75 }}>
            This preview checks the institution context bar and page spacing.
          </Typography>
        </Paper>
      </Stack>
    </InstitutionLayout>
  );
}
