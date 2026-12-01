import type { LucideIcon } from "lucide-react";

const tones = {
  indigo: { icon: "bg-[#f0efff] text-[#6960df]", bars: "bg-[#d8d4ff]", strong: "bg-[#837bed]" },
  green: { icon: "bg-[#eaf8f1] text-[#43a77a]", bars: "bg-[#ccebdc]", strong: "bg-[#70c39a]" },
  amber: { icon: "bg-[#fff7e8] text-[#d89b39]", bars: "bg-[#ffe4b5]", strong: "bg-[#f3bd67]" },
  rose: { icon: "bg-[#fff0ed] text-[#e17d6b]", bars: "bg-[#ffd9d2]", strong: "bg-[#ef9c8d]" },
};

export function MetricCard({
  title,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: keyof typeof tones;
}) {
  const colors = tones[tone];
  return (
    <article className="relative h-[142px] overflow-hidden rounded-[10px] border border-[#edecf3] bg-white p-[15px] shadow-[0_2px_6px_#28264a04]">
      <div className="flex items-center justify-between text-[10px] text-[#858698]">
        <span>{title}</span>
        <span className={`grid size-[25px] place-items-center rounded-[7px] ${colors.icon}`}><Icon size={15} strokeWidth={1.8} /></span>
      </div>
      <p className="mt-[9px] font-display text-[22px] font-bold tracking-[-.7px] text-[#292a3e]">{value}</p>
      <p className="mt-[5px] text-[9px] text-[#a1a2b1]">{detail}</p>
      <div aria-hidden="true" className="absolute bottom-3 right-[14px] flex h-[29px] w-[78px] items-end gap-1">
        {[32, 47, 37, 60, 48, 72, 57, 80, 68, 92].map((height, index) => (
          <i key={index} className={`block w-[6px] rounded-t-[3px] ${index > 6 ? colors.strong : colors.bars}`} style={{ height: `${height}%` }} />
        ))}
      </div>
    </article>
  );
}
