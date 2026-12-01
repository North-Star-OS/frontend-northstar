import type { ReactNode } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import { X } from "lucide-react";

export function AcademicDialog({ open, title, onClose, children, size = "md" }: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  size?: "md" | "lg";
}) {
  return (
    <Dialog open={open} onClose={onClose} className="fixed inset-0 z-50">
      <div className="fixed inset-0 bg-ink/35 transition-opacity" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-3 sm:p-6">
        <DialogPanel className={`w-full ${size === "lg" ? "max-w-3xl" : "max-w-lg"} rounded-2xl border border-line bg-white shadow-xl`}>
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
            <DialogTitle className="font-display text-base font-bold text-ink">{title}</DialogTitle>
            <button type="button" aria-label="Close dialog" onClick={onClose} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-slate-100"><X size={16} /></button>
          </div>
          <div className="px-5 py-5 sm:px-6">{children}</div>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
