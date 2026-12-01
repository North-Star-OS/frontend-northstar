import { Building2, GraduationCap } from "lucide-react";

export function InstitutionMixCard({
  schools,
  colleges,
  activeSchools,
  activeColleges,
}: {
  schools: number;
  colleges: number;
  activeSchools: number;
  activeColleges: number;
}) {
  const total = schools + colleges;
  const schoolRate = total ? Math.round((schools / total) * 100) : 0;
  const collegeRate = total ? 100 - schoolRate : 0;
  return (
    <section className="min-h-[302px] rounded-[10px] border border-[#edecf3] bg-white px-[17px] pb-[14px] pt-[17px] shadow-[0_2px_6px_#28264a04]">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-[12px] font-bold text-[#292a3e]">Institution overview</h2>
          <p className="mt-[5px] text-[9px] text-[#9a9baa]">Schools and colleges in your platform</p>
        </div>
        <span className="rounded-md border border-[#ececf2] px-2 py-[6px] text-[9px] text-[#757687]">All institutions</span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-[#faf9ff] p-3">
          <div className="flex items-center gap-2 text-[10px] text-[#77798b]"><span className="grid size-7 place-items-center rounded-md bg-[#efedff] text-[#6c63e9]"><GraduationCap size={15} /></span>Schools</div>
          <div className="mt-3 flex items-end justify-between"><strong className="font-display text-[20px] text-[#292a3e]">{schools}</strong><small className="text-[9px] text-[#9294a7]">{schoolRate}% of total</small></div>
          <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-[#edebfa]"><i className="block h-full rounded-full bg-[#766de7]" style={{ width: `${schoolRate}%` }} /></div>
          <p className="mt-2 text-[9px] text-[#9294a7]">{activeSchools} active</p>
        </div>
        <div className="rounded-lg bg-[#fffaf2] p-3">
          <div className="flex items-center gap-2 text-[10px] text-[#77798b]"><span className="grid size-7 place-items-center rounded-md bg-[#fff3df] text-[#d89b39]"><Building2 size={15} /></span>Colleges</div>
          <div className="mt-3 flex items-end justify-between"><strong className="font-display text-[20px] text-[#292a3e]">{colleges}</strong><small className="text-[9px] text-[#9294a7]">{collegeRate}% of total</small></div>
          <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-[#f7eddb]"><i className="block h-full rounded-full bg-[#f3bd67]" style={{ width: `${collegeRate}%` }} /></div>
          <p className="mt-2 text-[9px] text-[#9294a7]">{activeColleges} active</p>
        </div>
      </div>

      <div className="mt-5 border-t border-[#f1f1f5] pt-3">
        <div className="mb-2 flex items-center justify-between text-[9px] text-[#9293a3]"><span>Active institutions</span><span>{activeSchools + activeColleges} of {total}</span></div>
        <div className="flex h-2 overflow-hidden rounded-full bg-[#f0f0f4]"><i className="h-full bg-[#766de7]" style={{ width: `${total ? (activeSchools / total) * 100 : 0}%` }} /><i className="h-full bg-[#f3bd67]" style={{ width: `${total ? (activeColleges / total) * 100 : 0}%` }} /></div>
        <div className="mt-2 flex gap-4 text-[8px] text-[#9293a3]"><span className="flex items-center gap-1"><i className="size-[7px] rounded-full bg-[#766de7]" />Schools</span><span className="flex items-center gap-1"><i className="size-[7px] rounded-full bg-[#f3bd67]" />Colleges</span></div>
      </div>
    </section>
  );
}
