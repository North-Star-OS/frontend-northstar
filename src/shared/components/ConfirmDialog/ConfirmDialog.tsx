import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

export function ConfirmDialog({
  open,
  title,
  description,
  recordName,
  confirmLabel = "Confirm",
  onCancel,
  onConfirm,
  destructive = false,
}: {
  open: boolean;
  title: string;
  description: string;
  recordName?: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
  destructive?: boolean;
}) {
  return (
    <Dialog open={open} onClose={onCancel} className="relative z-50">
      <div className="fixed inset-0 bg-ink/35" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4">
        <DialogPanel className="w-full max-w-md rounded-2xl border border-line bg-white shadow-xl">
          <div className="border-b border-line px-6 py-4">
            <DialogTitle className="text-base font-bold text-ink">{title}</DialogTitle>
          </div>
          <div className="px-6 py-5">
            <p className="text-sm leading-6 text-slate-600">{description}</p>
            {recordName && <p className="mt-3 break-words text-sm font-semibold text-ink">{recordName}</p>}
          </div>
          <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
            <button type="button" onClick={onCancel} className="h-10 rounded-lg px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
            <button type="button" onClick={onConfirm} className={`h-10 rounded-lg px-4 text-sm font-semibold text-white ${destructive ? "bg-red-600 hover:bg-red-700" : "bg-brand hover:bg-brand/90"}`}>{confirmLabel}</button>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
