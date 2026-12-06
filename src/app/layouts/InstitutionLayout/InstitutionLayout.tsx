import type { ReactNode } from "react";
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
      <div role="status" className="mb-4 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink">
        Viewing <strong>{institutionName}</strong>
        <RouterLink to="/admin" className="ml-2 font-semibold text-brand hover:underline">
          Back to platform
        </RouterLink>
      </div>
      {children}
    </>
  );
}
