import { useParams, useSearchParams, Link } from "react-router";
import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { useAuth } from "@/shared/auth/AuthContext";
import { useRoles } from "@/features/roles";
import { ApiError } from "@/shared/api/ApiError";
import { useUsers, type UserStatus } from "..";

const statuses: UserStatus[] = ["invited", "active", "disabled", "deleted"];

export function UserListPage() {
  const { institutionId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 20)));
  const q = params.get("q") ?? "";
  const roleId = params.get("roleId") ?? "";
  const status = (params.get("status") ?? "") as UserStatus | "";
  const filters = { page, limit, ...(q ? { q } : {}), ...(roleId ? { roleId } : {}), ...(status ? { status } : {}) };
  const users = useUsers(institutionId, filters);
  const roleQuery = useRoles(institutionId, { page: 1, limit: 100 }, Boolean(user?.permissions.includes("role:read")));
  const roleOptions = roleQuery.data?.data ?? [];
  const pageCount = Math.max(1, Math.ceil((users.data?.meta.total ?? 0) / limit));

  function update(key: string, value: string) { const next = new URLSearchParams(params); if (value) next.set(key, value); else next.delete(key); if (key !== "page") next.delete("page"); setParams(next); }
  const errorText = users.error instanceof ApiError && users.error.status === 403 ? "You don’t have permission to view users in this institution." : "Users couldn’t be loaded. Check your connection and retry.";

  return <div className="space-y-5"><header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Institution / People</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">Users</h1><p className="mt-1 text-[11px] text-[#9294a6]">Manage users and their access to this institution.</p></div>{user?.permissions.includes("user:create") && <Link to={`/institutions/${institutionId}/users/new`} className="inline-flex h-[35px] items-center gap-2 self-start rounded-[7px] bg-[#6c63e9] px-3 text-[10px] font-semibold text-white no-underline"><Plus size={14} />Add user</Link>}</header>
    <section className="overflow-hidden rounded-[10px] border border-[#edecf3] bg-white"><div className="flex flex-col gap-2 border-b border-[#ececf3] p-3 lg:flex-row"><label className="flex h-[34px] min-w-0 flex-1 items-center gap-2 rounded-[7px] border border-[#ececf3] px-2.5 text-[#999] lg:max-w-[330px]"><Search size={14} /><input aria-label="Search users" value={q} onChange={(event) => update("q", event.target.value)} placeholder="Search name or email..." className="w-full bg-transparent text-[10px] outline-none" /></label><select aria-label="Filter users by role" value={roleId} onChange={(event) => update("roleId", event.target.value)} disabled={!user?.permissions.includes("role:read") || roleQuery.isError} className="h-[34px] rounded-[7px] border border-[#ececf3] bg-white px-2.5 text-[10px] text-[#686a7d] disabled:opacity-50"><option value="">All roles</option>{roleOptions.map((role) => <option key={role.id} value={role.id}>{role.name}</option>)}</select><select aria-label="Filter users by status" value={status} onChange={(event) => update("status", event.target.value)} className="h-[34px] rounded-[7px] border border-[#ececf3] bg-white px-2.5 text-[10px] text-[#686a7d]"><option value="">All statuses</option>{statuses.map((item) => <option key={item} value={item}>{item[0]?.toUpperCase()}{item.slice(1)}</option>)}</select></div>
      {!user?.permissions.includes("role:read") && <p className="border-b border-[#ececf3] bg-[#faf9ff] px-4 py-2 text-[9px] text-[#7770bf]">Role filtering is unavailable because your account doesn’t have role:read permission.</p>}
      {users.isLoading ? <div className="space-y-3 p-5">{[0, 1, 2].map((item) => <div key={item} className="h-10 animate-pulse rounded bg-[#f6f6fa]" />)}</div> : users.error ? <div role="alert" className="p-6 text-[11px] text-[#a64b48]">{errorText}<button onClick={() => void users.refetch()} className="ml-2 font-semibold underline">Retry</button></div> : <>
        <div className="overflow-x-auto px-2"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-[#ececf3] text-[8px] font-bold uppercase tracking-[.07em] text-[#9293a3]"><th className="px-2 py-3">Name</th><th className="px-2 py-3">Email</th><th className="px-2 py-3">Role</th><th className="px-2 py-3">Status</th><th /></tr></thead><tbody>{users.data?.data.map((item) => <tr key={item.id} className="border-b border-[#f1f1f5] last:border-0"><td className="px-2 py-3"><Link to={`/institutions/${institutionId}/users/${item.id}`} className="text-[10px] font-semibold text-[#48495c] no-underline hover:text-[#625ad9]">{item.name}</Link>{item.isPrincipal && <span className="ml-2 rounded bg-[#f1efff] px-1.5 py-0.5 text-[8px] text-[#625ad9]">Principal</span>}{item.role.key === "teacher" && <span className="ml-2 rounded bg-[#f1efff] px-1.5 py-0.5 text-[8px] text-[#625ad9]">Manage in Teachers</span>}</td><td className="px-2 py-3 text-[9px] text-[#77798b]">{item.email}</td><td className="px-2 py-3 text-[9px] text-[#77798b]">{item.role.name ?? "—"}</td><td className="px-2 py-3"><UserStatusPill status={item.status} /></td><td className="px-2 py-3 text-right">{!item.isPrincipal && item.role.key !== "teacher" && user?.permissions.includes("user:update") && item.id !== user.id && <Link to={`/institutions/${institutionId}/users/${item.id}/edit`} className="text-[9px] font-semibold text-[#625ad9] no-underline">Edit</Link>}</td></tr>)}</tbody></table></div>
        {(users.data?.data.length ?? 0) === 0 && <p className="px-4 py-9 text-center text-[10px] text-[#9294a7]">{q || roleId || status ? "No users match these filters." : "No users have been added."}</p>}
        <footer className="flex items-center justify-between border-t border-[#f1f1f5] px-4 py-3 text-[9px] text-[#9293a3]"><span>{users.data?.meta.total ?? 0} users</span><div className="flex items-center gap-2"><button aria-label="Previous page" disabled={page <= 1} onClick={() => update("page", String(page - 1))} className="grid size-7 place-items-center rounded border border-[#ececf3] disabled:opacity-40"><ChevronLeft size={14} /></button><span>Page {page} of {pageCount}</span><button aria-label="Next page" disabled={page >= pageCount} onClick={() => update("page", String(page + 1))} className="grid size-7 place-items-center rounded border border-[#ececf3] disabled:opacity-40"><ChevronRight size={14} /></button></div></footer>
      </>}</section></div>;
}

function UserStatusPill({ status }: { status: UserStatus }) {
  const tone = status === "active" ? "bg-[#eaf8f1] text-[#4d9c78]" : status === "invited" ? "bg-[#f1efff] text-[#625ad9]" : status === "disabled" ? "bg-[#fff4e8] text-[#c4884e]" : "bg-[#f2f3f7] text-[#727487]";
  return <span className={`rounded-full px-2 py-1 text-[8px] capitalize ${tone}`}>{status}</span>;
}
