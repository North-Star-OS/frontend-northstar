import type { ReactNode } from "react";

export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-base font-semibold leading-6 text-ink">{title}</h2>
        {description && <p className="text-sm leading-5 text-muted">{description}</p>}
      </div>
      {children}
    </section>
  );
}
