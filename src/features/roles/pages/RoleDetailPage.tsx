import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { ConfirmDialog } from "@/shared/components";
import { ApiError } from "@/shared/api/ApiError";
import { useDeleteRole, useRole } from "..";
import { AuthMessage } from "@/features/auth";

export function RoleDetailPage() {
  const { institutionId = "", roleId = "" } = useParams();
  const role = useRole(institutionId, roleId);
  const remove = useDeleteRole(institutionId, roleId);
  const { user } = useAuth();
  const { notify } = useSnackbar();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (role.isLoading) return <div role="status" className="h-40 animate-pulse rounded-xl bg-white" />;
  if (role.error || !role.data) return <AuthMessage>{role.error instanceof ApiError && role.error.status === 403 ? "You don’t have permission to view this role." : "This role could not be found."}</AuthMessage>;
  const item = role.data;
  const readOnly = item.isSystem || item.permissions.some((permission) => !user?.permissions.includes(permission));

  async function deleteRole() {
    setError(null);
    try { await remove.mutateAsync(); notify("Role deleted."); navigate(`/institutions/${institutionId}/roles`, { replace: true }); }
    catch (cause) { setError(cause instanceof ApiError && cause.code === "ROLE_IN_USE" ? "Move the users assigned to this role before deleting it." : cause instanceof ApiError ? cause.message : "The role could not be deleted."); }
    finally { setConfirmOpen(false); }
  }

  return <div className="mx-auto max-w-[900px] space-y-5"><header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Institution / Roles</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">{item.name}</h1><p className="mt-1 text-[11px] text-[#9294a6]">{item.description || "Role details and access"}</p></div><div className="flex gap-2">{!readOnly && user?.permissions.includes("role:update") && <Link to={`/institutions/${institutionId}/roles/${roleId}/edit`} className="inline-flex h-9 items-center rounded-md border border-[#e8e8ef] bg-white px-3 text-[10px] font-semibold text-[#626376] no-underline">Edit role</Link>}{!readOnly && !item.isSystem && user?.permissions.includes("role:delete") && <button onClick={() => setConfirmOpen(true)} className="h-9 rounded-md border border-[#f1d7d5] bg-white px-3 text-[10px] font-semibold text-[#a64b48]">Delete role</button>}</div></header>
    {error && <AuthMessage>{error}</AuthMessage>}
    {readOnly && <AuthMessage tone="info">This role is read-only because it is a system role or includes permissions you don’t hold.</AuthMessage>}
    <section className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6"><div className="grid gap-4 sm:grid-cols-3"><div><p className="text-[9px] uppercase tracking-wide text-[#9293a3]">Role type</p><span className="mt-1 inline-block rounded bg-[#f1efff] px-2 py-1 text-[9px] text-[#625ad9]">{item.isSystem ? "System role" : "Custom role"}</span></div><div><p className="text-[9px] uppercase tracking-wide text-[#9293a3]">Assigned users</p><strong className="mt-1 block text-[14px]">{item.userCount ?? 0}</strong></div><div><p className="text-[9px] uppercase tracking-wide text-[#9293a3]">Permission count</p><strong className="mt-1 block text-[14px]">{item.permissions.length}</strong></div></div></section>
    <section className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6"><h2 className="font-display text-[12px] font-bold">Permissions</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{item.permissions.map((permission) => <div key={permission} className="rounded-md border border-[#f0eff5] px-3 py-2 text-[10px] text-[#55566a]">{permission}</div>)}</div>{item.permissions.length === 0 && <p className="mt-3 text-[10px] text-[#9294a7]">This role has no permissions.</p>}</section>
    <Link to={`/institutions/${institutionId}/roles`} className="inline-block text-[10px] font-semibold text-[#625ad9] no-underline">← Back to roles</Link>
    <ConfirmDialog open={confirmOpen} title="Delete role?" description="This action cannot be undone. Users assigned to this role must be moved first." recordName={item.name} confirmLabel={remove.isPending ? "Deleting…" : "Delete role"} destructive onCancel={() => setConfirmOpen(false)} onConfirm={() => void deleteRole()} />
  </div>;
}
