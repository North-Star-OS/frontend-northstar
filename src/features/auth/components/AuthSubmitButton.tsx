import type { ReactNode } from "react";

export function AuthSubmitButton({ children, pending }: { children: ReactNode; pending: boolean }) {
  return <button type="submit" disabled={pending} className="inline-flex h-11 w-full items-center justify-center rounded-[7px] bg-[#6c63e9] px-4 text-[11px] font-semibold text-white shadow-[0_3px_8px_#6c63e925] hover:bg-[#5c54d2] disabled:cursor-wait disabled:opacity-65">{pending ? "Please wait…" : children}</button>;
}
