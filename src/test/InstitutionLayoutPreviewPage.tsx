import { InstitutionLayout } from "@/app/layouts/InstitutionLayout";
import { PageHeader } from "@/shared/components/PageHeader";

export function InstitutionLayoutPreviewPage() {
  return (
    <InstitutionLayout institutionName="Cedar Grove School">
      <div className="space-y-6">
        <PageHeader
          title="Institution overview"
          subtitle="Review this institution’s profile and principal access."
          breadcrumbs={[
            { label: "Institutions", to: "/admin/institutions" },
            { label: "Cedar Grove School" },
          ]}
        />
        <section className="space-y-2 rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-ink">Institution workspace</h2>
          <p className="text-[13px] leading-5 text-muted">
            This preview checks the institution context bar and page spacing.
          </p>
        </section>
      </div>
    </InstitutionLayout>
  );
}
