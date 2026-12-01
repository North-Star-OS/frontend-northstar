import type { AcademicYearStatus } from "./types";

const styles: Record<AcademicYearStatus, string> = {
  draft: "bg-amber-100 text-amber-800",
  active: "bg-green-100 text-green-800",
  closed: "bg-slate-200 text-slate-700",
};

export function YearStatusBadge({ status }: { status: AcademicYearStatus }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${styles[status]}`}>
      {status}
    </span>
  );
}
