import type { ReactNode } from "react";

export function DashboardMetric({ title, value, detail, tone, icon }: { title: string; value: number; detail: string; tone: "violet" | "green" | "amber" | "blue"; icon: ReactNode }) {
  const colors = { violet: "bg-[#f0efff] text-[#6960df]", green: "bg-[#eaf8f1] text-[#43a77a]", amber: "bg-[#fff7e8] text-[#d89b39]", blue: "bg-[#e9f2ff] text-[#5c90cf]" };
  return <article className="rounded-[10px] border border-[#edecf3] bg-white p-[15px] shadow-[0_2px_6px_#28264a04]"><div className="flex items-center justify-between text-[10px] text-[#858698]"><span>{title}</span><span className={`grid size-[27px] place-items-center rounded-[7px] ${colors[tone]}`}>{icon}</span></div><strong className="mt-2 block font-display text-[22px] font-bold tracking-[-.6px] text-[#292a3e]">{value.toLocaleString()}</strong><p className="mt-1 text-[9px] text-[#a1a2b1]">{detail}</p></article>;
}
