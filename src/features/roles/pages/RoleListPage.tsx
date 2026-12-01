import { Link, useParams, useSearchParams } from "react-router";
import { Search, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useRoles } from "..";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";

export function RoleListPage() {
  const { institutionId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 20)));
  const q = params.get("q") ?? "";
  const roles = useRoles(institutionId, { page, limit, ...(q ? { q } : {}) });
  const { user } = useAuth();
  const pages = Math.max(1, Math.ceil((roles.data?.meta.total ?? 0) / limit));
  const searchableRoles = roles.data?.data ?? [];

  function update(key: string, value: string) { const next = new URLSearchParams(params); if (value) next.set(key, value); else next.delete(key); if (key === "q") next.delete("page"); setParams(next); }

  return <div className="space-y-5"><header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Institution / Access control</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">Roles</h1><p className="mt-1 text-[11px] text-[#9294a6]">Manage role permissions for this institution.</p></div>{user?.permissions.includes("role:create") && <Link to={`/institutions/${institutionId}/roles/new`} className="inline-flex h-[35px] items-center gap-2 self-start rounded-[7px] bg-[#6c63e9] px-3 text-[10px] font-semibold text-white no-underline"><Plus size={14} />Create role</Link>}</header>
    <section className="overflow-hidden rounded-[10px] border border-[#edecf3] bg-white"><div className="flex flex-col gap-2 border-b border-[#ececf3] p-3 sm:flex-row"><label className="flex h-[34px] max-w-[340px] flex-1 items-center gap-2 rounded-[7px] border border-[#ececf3] px-2.5 text-[#999]"><Search size={14} /><input aria-label="Search roles" value={q} onChange={(event) => update("q", event.target.value)} placeholder="Search roles..." className="w-full bg-transparent text-[10px] outline-none" /></label></div>
      {roles.isLoading ? <div className="space-y-3 p-5">{[0, 1, 2].map((item) => <div key={item} className="h-10 animate-pulse rounded bg-[#f6f6fa]" />)}</div> : roles.error ? <div role="alert" className="p-6 text-[11px] text-[#a64b48]">{roles.error instanceof ApiError && roles.error.status === 403 ? "You don’t have permission to view roles." : "Roles couldn’t be loaded."}<button onClick={() => void roles.refetch()} className="ml-2 font-semibold underline">Retry</button></div> : <>
        <div className="overflow-x-auto px-2"><table className="w-full min-w-[560px] text-left"><thead><tr className="border-b border-[#ececf3] text-[8px] font-bold uppercase tracking-[.07em] text-[#9293a3]"><th className="px-2 py-3">Role</th><th className="px-2 py-3">Type</th><th className="px-2 py-3">Permissions</th><th className="px-2 py-3">Users</th><th /></tr></thead><tbody>{searchableRoles.map((role) => { const readOnly = role.isSystem || role.permissions.some((permission) => !user?.permissions.includes(permission)); return <tr key={role.id} className="border-b border-[#f1f1f5] last:border-0"><td className="px-2 py-3"><Link to={`/institutions/${institutionId}/roles/${role.id}`} className="text-[10px] font-semibold text-[#48495c] no-underline hover:text-[#625ad9]">{role.name}</Link><span className="mt-0.5 block text-[8px] text-[#9293a3]">{role.description || role.key}</span></td><td className="px-2 py-3"><span className={`rounded px-2 py-1 text-[8px] ${role.isSystem ? "bg-[#f1efff] text-[#625ad9]" : "bg-[#f2f3f7] text-[#727487]"}`}>{role.isSystem ? "System" : "Custom"}</span></td><td className="px-2 py-3 text-[9px] text-[#77798b]">{role.permissions.length}</td><td className="px-2 py-3 text-[9px] text-[#77798b]">{role.userCount ?? "—"}</td><td className="px-2 py-3 text-right">{readOnly ? <span className="text-[8px] text-[#9293a3]">Read only</span> : <Link to={`/institutions/${institutionId}/roles/${role.id}/edit`} className="text-[9px] font-semibold text-[#625ad9] no-underline">Edit</Link>}</td></tr>; })}</tbody></table></div>
        {searchableRoles.length === 0 && <p className="px-4 py-9 text-center text-[10px] text-[#9294a7]">{q ? "No roles match your search." : "No roles have been added."}</p>}
        <footer className="flex items-center justify-between border-t border-[#f1f1f5] px-4 py-3 text-[9px] text-[#9293a3]"><span>{roles.data?.meta.total ?? 0} roles</span><div className="flex items-center gap-2"><button aria-label="Previous page" disabled={page <= 1} onClick={() => update("page", String(page - 1))} className="grid size-7 place-items-center rounded border border-[#ececf3] disabled:opacity-40"><ChevronLeft size={14} /></button><span>Page {page} of {pages}</span><button aria-label="Next page" disabled={page >= pages} onClick={() => update("page", String(page + 1))} className="grid size-7 place-items-center rounded border border-[#ececf3] disabled:opacity-40"><ChevronRight size={14} /></button></div></footer>
      </>}</section></div>;
}
