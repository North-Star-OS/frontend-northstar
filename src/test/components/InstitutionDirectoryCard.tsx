import { useMemo, useState } from "react";
import { ArrowRight, MoreHorizontal, Search } from "lucide-react";
import { Link } from "react-router";
import { institutionPreviewRows } from "@/test/fixtures/institutions";

const avatarTones = ["bg-[#eee5fb] text-[#8669a9]", "bg-[#f8e6da] text-[#a66e53]", "bg-[#e2f1e7] text-[#5c8e6c]", "bg-[#e2edfa] text-[#567caa]"];

export function InstitutionDirectoryCard() {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => institutionPreviewRows
    .filter((institution) => `${institution.name} ${institution.code} ${institution.email}`.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 4), [query]);
  return (
    <section className="overflow-hidden rounded-[10px] border border-[#edecf3] bg-white shadow-[0_2px_6px_#28264a04]">
      <div className="flex flex-col gap-3 px-[17px] py-[15px] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-[12px] font-bold text-[#292a3e]">Recently added institutions</h2>
          <p className="mt-1 text-[9px] text-[#9a9baa]">Your latest institution registrations</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex h-[30px] w-full items-center gap-2 rounded-[6px] border border-[#ececf3] px-2 text-[#999] sm:w-[190px]">
            <Search size={13} />
            <input aria-label="Search institutions" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search institutions..." className="w-full min-w-0 bg-transparent text-[9px] outline-none placeholder:text-[#aaa]" />
          </label>
          <Link to="/admin/institutions" className="flex shrink-0 items-center gap-1 text-[9px] font-semibold text-[#625ad9] no-underline">View all <ArrowRight size={12} /></Link>
        </div>
      </div>
      <div className="overflow-x-auto px-[10px] pb-1">
        <table className="w-full min-w-[600px] border-collapse text-left">
          <thead>
            <tr className="border-b border-[#ececf3] text-[8px] font-bold uppercase tracking-[.07em] text-[#9293a3]">
              <th className="px-2 py-3">Institution</th><th className="px-2 py-3">Type</th><th className="px-2 py-3">Contact email</th><th className="px-2 py-3">Status</th><th className="w-10 px-2 py-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((institution, index) => {
              const words = institution.name.split(" ");
              const initials = `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`;
              const active = institution.status === "active";
              return (
                <tr key={institution.id} className="border-b border-[#f1f1f5] last:border-0 hover:bg-[#fcfcff]">
                  <td className="px-2 py-[9px]">
                    <div className="flex items-center gap-2">
                      <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[7px] font-bold ${avatarTones[index % avatarTones.length]}`}>{initials}</span>
                      <span className="min-w-0"><span className="block truncate text-[9px] font-semibold text-[#48495c]">{institution.name}</span><span className="mt-0.5 block text-[8px] text-[#9293a3]">{institution.code}</span></span>
                    </div>
                  </td>
                  <td className="px-2 py-[9px] text-[9px] text-[#77798b]">{institution.type === "school" ? "School" : "College"}</td>
                  <td className="px-2 py-[9px] text-[9px] text-[#77798b]">{institution.email}</td>
                  <td className="px-2 py-[9px]"><span className={`inline-flex items-center gap-1 rounded-full px-[7px] py-[4px] text-[8px] font-medium ${active ? "bg-[#eaf8f1] text-[#4d9c78]" : "bg-[#fff4e8] text-[#c4884e]"}`}><i className={`size-[5px] rounded-full ${active ? "bg-[#57b786]" : "bg-[#e7a05e]"}`} />{active ? "Active" : "Suspended"}</span></td>
                  <td className="px-2 py-[9px]"><span aria-hidden="true" className="grid size-7 place-items-center text-[#999aab]"><MoreHorizontal size={15} /></span></td>
                </tr>
              );
            })}
            {rows.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-[10px] text-[#9294a7]">No institutions match “{query}”.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
