import type { ReactNode } from "react";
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
    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted">
            {breadcrumbs.map((item, index) =>
              item.to ? (
                <RouterLink
                  key={`${item.label}-${index}`}
                  to={item.to}
                  className="hover:text-ink hover:underline"
                >
                  {item.label}
                </RouterLink>
              ) : (
                <span key={`${item.label}-${index}`}>
                  {item.label}
                </span>
              ),
            )}
          </nav>
        )}
        <h1 className="font-display text-[22px] font-semibold leading-[1.35] tracking-[-0.025em] text-ink">
          {title}
        </h1>
        {subtitle && <p className="mt-1 text-[13px] leading-5 text-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
