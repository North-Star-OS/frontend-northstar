import { LockKeyhole } from "lucide-react";

export function ReadOnlyBanner({ yearName }: { yearName: string }) {
  return (
    <div role="status" aria-label={`${yearName} read-only notice`} className="flex min-w-0 items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2.5 text-slate-700 sm:items-center">
      <LockKeyhole size={15} className="mt-0.5 shrink-0 sm:mt-0" aria-hidden="true" />
      <p className="min-w-0 text-[11px] leading-4"><span className="font-semibold">{yearName} is read-only.</span> Classes, subject assignments, enrollments, roll numbers and results cannot be changed.</p>
    </div>
  );
}
