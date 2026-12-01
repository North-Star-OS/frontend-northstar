import { useMemo } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import { institutionPreviewRows } from "@/test/fixtures/institutions";

export function DesignPreviewPage() {
  const [params, setParams] = useSearchParams();
  const page = Math.max(0, Number(params.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(params.get("limit") ?? 8)));
  const query = (params.get("q") ?? "").trim().toLowerCase();
  const type = params.get("type") ?? "";
  const status = params.get("status") ?? "";
  const filteredRows = useMemo(() => institutionPreviewRows.filter((row) =>
    (!query || `${row.name} ${row.code} ${row.email}`.toLowerCase().includes(query)) &&
    (!type || row.type === type) && (!status || row.status === status)), [query, status, type]);
  const start = (page - 1) * pageSize;
  const visibleRows = filteredRows.slice(start, start + pageSize);

  function updateFilter(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    next.delete("page");
    setParams(next);
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">School / Directory</p>
          <h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px] text-[#27283b]">Institutions</h1>
          <p className="mt-1 text-[11px] text-[#9294a6]">Browse and manage schools and colleges across your platform.</p>
        </div>
        <Link to="/admin" className="inline-flex h-[34px] items-center gap-2 self-start rounded-[7px] border border-[#e8e8ef] bg-white px-3 text-[10px] font-semibold text-[#6f7080] no-underline hover:bg-[#faf9ff] sm:self-auto"><ArrowLeft size={14} />Dashboard</Link>
      </section>

      <section className="overflow-hidden rounded-[10px] border border-[#edecf3] bg-white shadow-[0_2px_6px_#28264a04]">
        <div className="flex flex-col gap-2 border-b border-[#ececf3] px-4 py-3 sm:flex-row sm:items-center">
          <label className="flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded-[7px] border border-[#ececf3] px-2.5 text-[#999] sm:max-w-[300px]">
            <Search size={14} />
            <input aria-label="Search institutions" value={params.get("q") ?? ""} onChange={(event) => updateFilter("q", event.target.value)} placeholder="Search institutions..." className="w-full bg-transparent text-[10px] outline-none placeholder:text-[#aaa]" />
          </label>
          <select aria-label="Filter by type" value={type} onChange={(event) => updateFilter("type", event.target.value)} className="h-[34px] rounded-[7px] border border-[#ececf3] bg-white px-2.5 text-[10px] text-[#686a7d]"><option value="">All types</option><option value="school">School</option><option value="college">College</option></select>
          <select aria-label="Filter by status" value={status} onChange={(event) => updateFilter("status", event.target.value)} className="h-[34px] rounded-[7px] border border-[#ececf3] bg-white px-2.5 text-[10px] text-[#686a7d]"><option value="">All statuses</option><option value="active">Active</option><option value="suspended">Suspended</option></select>
        </div>
        <div className="overflow-x-auto px-2">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead><tr className="border-b border-[#ececf3] text-[8px] font-bold uppercase tracking-[.07em] text-[#9293a3]"><th className="px-2 py-3">Institution</th><th className="px-2 py-3">Type</th><th className="px-2 py-3">Contact email</th><th className="px-2 py-3">Phone</th><th className="px-2 py-3">Status</th></tr></thead>
            <tbody>
              {visibleRows.map((row) => (
                <tr key={row.id} className="border-b border-[#f1f1f5] last:border-0 hover:bg-[#fcfcff]">
                  <td className="px-2 py-3"><span className="block text-[10px] font-semibold text-[#48495c]">{row.name}</span><span className="mt-0.5 block text-[9px] text-[#9293a3]">{row.code}</span></td>
                  <td className="px-2 py-3 text-[10px] text-[#77798b]">{row.type === "school" ? "School" : "College"}</td>
                  <td className="px-2 py-3 text-[10px] text-[#77798b]">{row.email}</td>
                  <td className="px-2 py-3 text-[10px] text-[#77798b]">{row.phone}</td>
                  <td className="px-2 py-3"><span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[9px] ${row.status === "active" ? "bg-[#eaf8f1] text-[#4d9c78]" : "bg-[#fff4e8] text-[#c4884e]"}`}><i className={`size-[5px] rounded-full ${row.status === "active" ? "bg-[#57b786]" : "bg-[#e7a05e]"}`} />{row.status === "active" ? "Active" : "Suspended"}</span></td>
                </tr>
              ))}
              {visibleRows.length === 0 && <tr><td colSpan={5} className="px-3 py-10 text-center text-[10px] text-[#9294a7]">No institutions match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-[#f1f1f5] px-4 py-3 text-[9px] text-[#9293a3]">
          <span>Showing {filteredRows.length ? start + 1 : 0}–{Math.min(start + pageSize, filteredRows.length)} of {filteredRows.length} institutions</span>
          <div className="flex items-center gap-2">
            <button aria-label="Previous page" disabled={page <= 1} onClick={() => updateFilter("page", String(page - 1))} className="grid size-7 place-items-center rounded border border-[#ececf3] disabled:opacity-40"><ChevronLeft size={14} /></button>
            <span>Page {page} of {Math.max(1, Math.ceil(filteredRows.length / pageSize))}</span>
            <button aria-label="Next page" disabled={start + pageSize >= filteredRows.length} onClick={() => updateFilter("page", String(page + 1))} className="grid size-7 place-items-center rounded border border-[#ececf3] disabled:opacity-40"><ChevronRight size={14} /></button>
          </div>
        </div>
        <p className="px-4 pb-3 text-[9px] text-[#a1a2b1]">Design preview · Sample records for layout review</p>
      </section>
    </div>
  );
}
