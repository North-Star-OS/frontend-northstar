import { useState } from "react";
import { AcademicDialog } from "./AcademicDialog";

export function AcademicConfirmDialog({ open, title, description, confirmLabel, recordName, pending = false, destructive = false, typeToConfirm, error, onCancel, onConfirm }: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  recordName?: string;
  pending?: boolean;
  destructive?: boolean;
  typeToConfirm?: string;
  error?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const [typed, setTyped] = useState("");
  const canConfirm = !pending && (!typeToConfirm || typed === typeToConfirm);
  return (
    <AcademicDialog open={open} title={title} onClose={onCancel}>
      <div className="space-y-4">
        <p className="text-sm leading-6 text-muted">{description}</p>
        {recordName && <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm font-semibold text-ink">{recordName}</p>}
        {typeToConfirm && <label className="block space-y-1.5 text-xs font-semibold text-ink">Type <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono">{typeToConfirm}</span> to confirm<input autoFocus value={typed} onChange={(event) => setTyped(event.target.value)} className="h-10 w-full rounded-lg border border-line px-3 text-sm font-normal outline-none focus:border-brand focus:ring-2 focus:ring-brand/20" /></label>}
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-800">{error}</p>}
        <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} disabled={pending} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={!canConfirm} className={`h-10 rounded-lg px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${destructive ? "bg-red-700 hover:bg-red-800" : "bg-brand hover:bg-violet-700"}`}>{pending ? "Working…" : confirmLabel}</button>
        </div>
      </div>
    </AcademicDialog>
  );
}
