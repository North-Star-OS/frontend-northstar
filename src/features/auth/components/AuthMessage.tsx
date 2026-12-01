import type { ReactNode } from "react";

export function AuthMessage({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" | "info" }) {
  const styles = {
    error: "border-[#f1d7d5] bg-[#fff7f6] text-[#a64b48]",
    success: "border-[#cde9da] bg-[#f2fbf6] text-[#3e8c67]",
    info: "border-[#deddf5] bg-[#f8f7ff] text-[#625ad9]",
  };
  return <div role="status" className={`rounded-[7px] border px-3 py-2.5 text-[11px] leading-5 ${styles[tone]}`}>{children}</div>;
}
