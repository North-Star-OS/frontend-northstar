export function InstitutionMixRow({
  label,
  active,
  suspended,
}: {
  label: string;
  active: number;
  suspended: number;
}) {
  const total = active + suspended;
  const activeWidth = total === 0 ? 0 : (active / total) * 100;
  const suspendedWidth = total === 0 ? 0 : (suspended / total) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-ink">{label}</p>
        <p className="text-[11px] text-muted">
          {total} institutions
        </p>
      </div>
      <div
        aria-label={`${label}: ${active} active, ${suspended} suspended`}
        role="img"
        className="flex h-[9px] w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div className="bg-emerald-600" style={{ width: `${activeWidth}%` }} />
        <div className="bg-amber-500" style={{ width: `${suspendedWidth}%` }} />
      </div>
      <div className="flex gap-3">
        <p className="text-[10px] text-emerald-700">
          {active} active
        </p>
        <p className="text-[10px] text-amber-700">
          {suspended} suspended
        </p>
      </div>
    </div>
  );
}
