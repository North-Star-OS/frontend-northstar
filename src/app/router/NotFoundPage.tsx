import { Link as RouterLink } from "react-router";

export function NotFoundPage() {
  return (
    <main className="flex min-h-[65vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-xs font-bold uppercase tracking-wider text-brand">
        404 · Page not found
      </p>
      <h1 className="font-display text-[22px] font-semibold leading-[1.35] tracking-tight text-ink">We can’t find that page</h1>
      <p className="max-w-[420px] text-sm leading-6 text-muted">
        The link may be outdated, or the page may have moved.
      </p>
      <RouterLink to="/admin" className="mt-1 inline-flex h-10 items-center rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand/90">
        Go to overview
      </RouterLink>
    </main>
  );
}
