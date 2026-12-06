import { AuthLayout } from "@/app/layouts/AuthLayout";

export function AuthLayoutPreviewPage() {
  return (
    <AuthLayout>
      <div className="space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            Your workspace
          </p>
          <h1 className="font-display text-[22px] font-semibold leading-[1.35] tracking-tight text-ink">
            Sign in to Northstar
          </h1>
          <p className="text-sm leading-6 text-muted">
            Your account gives you access to the tools for your institution.
          </p>
        </div>
        <section className="space-y-2 rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-semibold text-ink">
            A focused space for your school day
          </h2>
          <p className="text-[13px] leading-5 text-muted">
            The sign-in form will be connected in the authentication story.
          </p>
        </section>
      </div>
    </AuthLayout>
  );
}
