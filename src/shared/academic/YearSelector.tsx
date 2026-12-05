import { Link } from "react-router";
import { ChevronDown, RotateCw } from "lucide-react";
import type { AcademicYear } from "./types";
import { YearStatusBadge } from "./YearStatusBadge";

export function YearSelector({
  institutionId,
  years,
  selectedId,
  loading,
  error,
  errorMessage = "Academic years couldn’t be loaded.",
  onChange,
  onRetry,
}: {
  institutionId: string;
  years: AcademicYear[];
  selectedId?: string;
  loading: boolean;
  error: boolean;
  errorMessage?: string;
  onChange: (id: string) => void;
  onRetry: () => void;
}) {
  if (loading) {
    return <div role="status" aria-label="Loading academic years" className="h-9 w-full animate-pulse rounded-lg bg-slate-100 sm:w-64" />;
  }
  if (error) {
    return (
      <div role="alert" className="flex min-h-9 items-center gap-2 text-[11px] text-red-700">
        <span>{errorMessage}</span>
        <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"><RotateCw size={12} />Retry</button>
      </div>
    );
  }
  if (years.length === 0) {
    return (
      <div className="flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-600">
        <span>No academic year yet.</span>
        {/* {console.log("institutionId" , institutionId)} */}
        <Link to={`/institutions/${institutionId}/academic-years`} className="font-semibold text-brand underline-offset-2 hover:underline">Create academic year</Link>
      </div>
    );
  }

  return (
    <label className="relative flex h-9 min-w-0 items-center rounded-lg border border-line bg-white focus-within:ring-2 focus-within:ring-brand/30 sm:w-64">
      <span className="sr-only">Academic year</span>
      <select
        aria-label="Academic year"
        value={selectedId ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 appearance-none rounded-lg bg-transparent px-3 pr-8 text-[11px] font-semibold text-ink outline-none"
      >
        <option value="" disabled>Choose an academic year</option>
        {years.map((year) => <option key={year.id} value={year.id}>{year.name}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden="true" className="pointer-events-none absolute right-3 text-muted" />
    </label>
  );
}

export function SelectedYearStatus({ year }: { year?: AcademicYear }) {
  return year ? <YearStatusBadge status={year.status} /> : null;
}
