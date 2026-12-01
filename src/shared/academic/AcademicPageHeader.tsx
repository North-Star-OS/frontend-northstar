import type { ReactNode } from "react";
import { Link } from "react-router";
import { ChevronRight } from "lucide-react";

export function AcademicPageHeader({ institutionId, eyebrow, title, description, action }: { institutionId: string; eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div className="min-w-0"><nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted"><Link to={`/institutions/${institutionId}`} className="text-muted no-underline hover:text-brand">Institution</Link><ChevronRight size={12} /><span>{eyebrow}</span></nav><h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1><p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted">{description}</p></div>{action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}</header>;
}
