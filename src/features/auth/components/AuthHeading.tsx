export function AuthHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return <div className="mb-6"><p className="text-[9px] font-bold uppercase tracking-[1.2px] text-[#7770df]">Northstar School OS</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.6px] text-[#292a3e]">{title}</h1><p className="mt-1.5 text-[11px] leading-5 text-[#898a9b]">{subtitle}</p></div>;
}
