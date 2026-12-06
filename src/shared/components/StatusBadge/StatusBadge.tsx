const statusStyles: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-800",
  invited: "bg-amber-100 text-amber-800",
  suspended: "bg-red-100 text-red-800",
  deleted: "bg-slate-100 text-slate-600",
};

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  return (
    <span className={`inline-flex min-h-[23px] items-center rounded px-2 text-[11px] font-semibold ${statusStyles[normalized] ?? "bg-slate-100 text-slate-600"}`}>
      {normalized === "active" ? "Active" : normalized === "invited" ? "Invited" : normalized === "suspended" ? "Suspended" : normalized === "deleted" ? "Deleted" : status}
    </span>
  );
}
