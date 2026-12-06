import { useState, type FormEvent } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import type { Institution } from "../types";

export type InstitutionAction = "suspend" | "delete" | "replace-principal";
type ActionInput = { reason?: string; principal?: { name: string; email: string; phone?: string } };

export function InstitutionActionDialog({ open, mode, institution, pending, error, onClose, onSubmit }: {
  open: boolean;
  mode: InstitutionAction | null;
  institution: Institution;
  pending: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (input: ActionInput) => void;
}) {
  const [reason, setReason] = useState("");
  const [typedCode, setTypedCode] = useState("");
  const [principalName, setPrincipalName] = useState("");
  const [principalEmail, setPrincipalEmail] = useState("");
  const [principalPhone, setPrincipalPhone] = useState("");
  if (!mode) return null;
  const title = mode === "suspend" ? "Suspend institution" : mode === "delete" ? "Delete institution" : "Replace principal";
  const canSubmit = mode === "suspend" ? Boolean(reason.trim()) : mode === "delete" ? typedCode === institution.code : Boolean(principalName.trim() && principalEmail.trim());
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    if (mode === "suspend") onSubmit({ reason: reason.trim() });
    if (mode === "delete") onSubmit({});
    if (mode === "replace-principal") onSubmit({ principal: { name: principalName.trim(), email: principalEmail.trim(), ...(principalPhone.trim() ? { phone: principalPhone.trim() } : {}) } });
  }

  return <Dialog open={open} onClose={() => { if (!pending) onClose(); }} className="relative z-50"><div className="fixed inset-0 bg-ink/35" aria-hidden="true"/><div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-3 sm:p-6"><DialogPanel className="w-full max-w-2xl rounded-2xl border border-line bg-white shadow-xl"><form onSubmit={submit}><div className="border-b border-line px-5 py-4 sm:px-6"><DialogTitle className="font-display text-base font-bold text-ink">{title}</DialogTitle></div><div className="px-5 py-5 sm:px-6">
    {mode === "suspend" && <><p className="mb-3 text-[11px] leading-5 text-[#77798b]">Suspending this institution signs out its users. Add a reason for the audit record.</p><label className="block text-[10px] font-semibold text-[#4b4c5d]">Reason<textarea required minLength={1} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} rows={4} className="mt-1.5 w-full rounded-md border border-[#e5e5ed] p-3 text-[11px] outline-none focus:border-[#6c63e9]" /></label></>}
    {mode === "delete" && <><p className="mb-3 text-[11px] leading-5 text-[#77798b]">This permanently removes the institution from active directories. This action is available only while it is suspended.</p><p className="mb-2 rounded-md bg-[#faf9ff] p-3 text-[10px] text-[#626376]">Type <strong>{institution.code}</strong> to confirm deletion.</p><input aria-label="Institution code confirmation" required value={typedCode} onChange={(event) => setTypedCode(event.target.value)} className="h-10 w-full rounded-md border border-[#e5e5ed] px-3 text-[11px] outline-none focus:border-[#6c63e9]" />{error && <p role="alert" className="mt-2 text-[10px] text-[#b84343]">{error}</p>}</>}
    {mode === "replace-principal" && <><p className="mb-4 text-[11px] leading-5 text-[#a66e53]">Replacing the principal disables the current principal and ends their active sessions. The replacement will receive an invitation.</p><div className="space-y-3"><label className="block text-[10px] font-semibold text-[#4b4c5d]">New principal name<input required maxLength={150} value={principalName} onChange={(event) => setPrincipalName(event.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[#e5e5ed] px-3 text-[11px]" /></label><label className="block text-[10px] font-semibold text-[#4b4c5d]">New principal email<input required type="email" value={principalEmail} onChange={(event) => setPrincipalEmail(event.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[#e5e5ed] px-3 text-[11px]" /></label><label className="block text-[10px] font-semibold text-[#4b4c5d]">Phone (optional)<input maxLength={40} value={principalPhone} onChange={(event) => setPrincipalPhone(event.target.value)} className="mt-1.5 h-10 w-full rounded-md border border-[#e5e5ed] px-3 text-[11px]" /></label></div>{error && <p role="alert" className="mt-3 text-[10px] text-[#b84343]">{error}</p>}</>}
  </div><div className="flex justify-end gap-2 border-t border-line px-5 py-4 sm:px-6"><button type="button" onClick={onClose} disabled={pending} className="h-10 rounded-lg px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50">Cancel</button><button type="submit" disabled={!canSubmit || pending} className={`h-10 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-50 ${mode === "delete" ? "bg-red-600 hover:bg-red-700" : "bg-brand hover:bg-brand/90"}`}>{pending ? "Please wait…" : mode === "suspend" ? "Suspend institution" : mode === "delete" ? "Delete institution" : "Replace principal"}</button></div></form></DialogPanel></div></Dialog>;
}
