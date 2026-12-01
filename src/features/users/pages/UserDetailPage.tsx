import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { ConfirmDialog } from "@/shared/components";
import { ApiError } from "@/shared/api/ApiError";
import { useRoles } from "@/features/roles";
import { AuthMessage } from "@/features/auth";
import { useDeleteUser, useResendUserInvite, useSetUserActive, useUser } from "..";

export function UserDetailPage() {
  const { institutionId = "", userId = "" } = useParams();
  const { user: viewer } = useAuth();
  const { notify } = useSnackbar();
  const navigate = useNavigate();
  const user = useUser(institutionId, userId);
  const roles = useRoles(institutionId, { page: 1, limit: 100 }, Boolean(viewer?.permissions.includes("role:read")));
  const activate = useSetUserActive(institutionId, userId);
  const invite = useResendUserInvite(institutionId, userId);
  const remove = useDeleteUser(institutionId, userId);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (user.isLoading) return <div role="status" className="h-40 animate-pulse rounded-xl bg-white" />;
  if (user.error || !user.data) return <AuthMessage>{user.error instanceof ApiError && user.error.status === 403 ? "You don’t have permission to view this user." : "This user could not be found."}</AuthMessage>;
  const record = user.data;
  const role = roles.data?.data.find((candidate) => candidate.id === record.role.id);
  const roleBeyondViewer = role?.permissions.some((permission) => !viewer?.permissions.includes(permission)) ?? false;
  const teacherManaged = record.role.key === "teacher";
  const isSelf = record.id === viewer?.id;
  const canManage = !record.isPrincipal && !teacherManaged && !roleBeyondViewer && Boolean(viewer?.permissions.includes("user:update"));

  async function changeStatus(active: boolean) {
    setError(null);
    try {
      const updated = await activate.mutateAsync(active);
      notify(updated.status === "invited" ? "This user is still invited and must accept the invitation." : active ? "User activated." : "User deactivated.");
    } catch (cause) { setError(cause instanceof ApiError ? cause.message : "The user status could not be changed."); }
  }
  async function resendInvite() {
    setError(null);
    try { const result = await invite.mutateAsync(); notify(result.inviteSent ? "Invitation sent again." : "The invitation email could not be sent.", result.inviteSent ? "success" : "warning"); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : "The invitation could not be resent."); }
  }
  async function deleteRecord() {
    setError(null);
    try { await remove.mutateAsync(); notify("User deleted."); navigate(`/institutions/${institutionId}/users`, { replace: true }); }
    catch (cause) { setError(cause instanceof ApiError ? cause.message : "The user could not be deleted."); }
    finally { setDeleteOpen(false); }
  }

  return <div className="mx-auto max-w-[900px] space-y-5"><header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Institution / Users</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">{record.name}</h1><p className="mt-1 text-[11px] text-[#9294a6]">User account and access details.</p></div><div className="flex flex-wrap gap-2">{canManage && userId !== viewer?.id && <Link to={`/institutions/${institutionId}/users/${userId}/edit`} className="inline-flex h-9 items-center rounded-md border border-[#e8e8ef] bg-white px-3 text-[10px] font-semibold text-[#626376] no-underline">Edit user</Link>}{canManage && record.status === "active" && !isSelf && <button disabled={activate.isPending} onClick={() => void changeStatus(false)} className="h-9 rounded-md border border-[#e8e8ef] px-3 text-[10px] font-semibold text-[#626376] disabled:opacity-50">Deactivate</button>}{canManage && record.status === "disabled" && <button disabled={activate.isPending} onClick={() => void changeStatus(true)} className="h-9 rounded-md border border-[#cde9da] bg-[#f2fbf6] px-3 text-[10px] font-semibold text-[#3e8c67] disabled:opacity-50">Activate</button>}{!record.isPrincipal && record.status === "invited" && viewer?.permissions.includes("user:invite") && <button disabled={invite.isPending} onClick={() => void resendInvite()} className="h-9 rounded-md border border-[#e8e8ef] px-3 text-[10px] font-semibold text-[#625ad9] disabled:opacity-50">Resend invite</button>}{!record.isPrincipal && !isSelf && record.status !== "deleted" && viewer?.permissions.includes("user:delete") && <button onClick={() => setDeleteOpen(true)} className="h-9 rounded-md border border-[#f1d7d5] px-3 text-[10px] font-semibold text-[#a64b48]">Delete</button>}</div></header>
    {error && <AuthMessage>{error}</AuthMessage>}
    {record.isPrincipal && <AuthMessage tone="info">Principal accounts are managed from the institution overview.</AuthMessage>}
    {teacherManaged && <AuthMessage tone="info">Teacher profiles, sign-in status and contact details are managed in the Teachers section.{viewer?.permissions.includes("teacher:read") && <><br /><Link to={`/institutions/${institutionId}/teachers`} className="mt-1 inline-block font-semibold text-brand">Open Teachers</Link></>}</AuthMessage>}
    {!viewer?.permissions.includes("role:read") && <AuthMessage tone="info">Role-based actions are limited because your account doesn’t have role:read permission.</AuthMessage>}
    {roleBeyondViewer && <AuthMessage tone="info">This user’s role includes permissions you don’t hold, so their access can’t be changed.</AuthMessage>}
    <section className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6"><div className="grid gap-5 sm:grid-cols-2"><Info label="Email address" value={record.email} /><Info label="Phone" value={record.phone || "Not provided"} /><Info label="Role" value={record.role.name ?? "Unknown role"} /><Info label="Status" value={record.status} /></div></section>
    <Link to={`/institutions/${institutionId}/users`} className="inline-block text-[10px] font-semibold text-[#625ad9] no-underline">← Back to users</Link>
    <ConfirmDialog open={deleteOpen} title="Delete user?" description="This user will lose access to the institution. This action cannot be undone." recordName={record.name} confirmLabel={remove.isPending ? "Deleting…" : "Delete user"} destructive onCancel={() => setDeleteOpen(false)} onConfirm={() => void deleteRecord()} />
  </div>;
}

function Info({ label, value }: { label: string; value: string }) { return <div><p className="text-[9px] uppercase tracking-wide text-[#9293a3]">{label}</p><p className="mt-1 text-[11px] font-medium capitalize text-[#48495c]">{value}</p></div>; }
