import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { ConfirmDialog } from "@/shared/components";
import { ApiError } from "@/shared/api/ApiError";
import { useRoles } from "@/features/roles";
import { AuthField } from "@/features/auth";
import { AuthMessage, AuthSubmitButton } from "@/features/auth";
import { useCreateUser, useUpdateUser, useUser } from "..";
import type { UserInput } from "../types";
import { createUserSchema } from "../schemas/user.schema";

type Values = { name: string; email: string; phone: string; roleId: string };

export function UserFormPage({ mode }: { mode: "create" | "edit" }) {
  const { institutionId = "", userId = "" } = useParams();
  const { user: viewer } = useAuth();
  const navigate = useNavigate();
  const { notify } = useSnackbar();
  const record = useUser(institutionId, userId);
  const canReadRoles = Boolean(viewer?.permissions.includes("role:read"));
  const roles = useRoles(institutionId, { page: 1, limit: 100 }, canReadRoles);
  const create = useCreateUser(institutionId);
  const update = useUpdateUser(institutionId, userId);
  const [error, setError] = useState<string | null>(null);
  const [pendingValues, setPendingValues] = useState<Values | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(createUserSchema), defaultValues: { name: "", email: "", phone: "", roleId: "" } });
  const isSelf = record.data?.id === viewer?.id;
  const choices = (roles.data?.data ?? []).filter((role) => role.scope === "institution" && role.key !== "principal" && role.key !== "super_admin" && role.key !== "teacher");
  const currentRole = choices.find((role) => role.id === record.data?.role.id);
  const roleBeyondViewer = Boolean(currentRole?.permissions.some((permission) => !viewer?.permissions.includes(permission)));

  useEffect(() => {
    if (mode === "edit" && record.data) form.reset({ name: record.data.name, email: record.data.email, phone: record.data.phone ?? "", roleId: record.data.role.id });
  }, [form, mode, record.data]);

  async function persist(values: Values) {
    setError(null);
    try {
      if (mode === "create") {
        const input: UserInput = { name: values.name, email: values.email, roleId: values.roleId, ...(values.phone.trim() ? { phone: values.phone.trim() } : {}) };
        const created = await create.mutateAsync(input);
        notify(created.inviteSent ? "User created and invitation sent." : "User created. The invitation email could not be sent.", created.inviteSent ? "success" : "warning");
        navigate(`/institutions/${institutionId}/users/${created.id}`, { replace: true });
      } else {
        const input = { name: values.name, phone: values.phone.trim() || null, ...(!isSelf && values.roleId !== record.data?.role.id ? { roleId: values.roleId } : {}) };
        await update.mutateAsync(input);
        notify("User details updated.");
        navigate(`/institutions/${institutionId}/users/${userId}`, { replace: true });
      }
    } catch (cause) {
      setError(cause instanceof ApiError && cause.code === "DUPLICATE_EMAIL" ? "That email address is already in use." : cause instanceof ApiError ? cause.message : "The user could not be saved.");
    }
  }

  async function submit(values: Values) {
    if (mode === "edit" && values.roleId !== record.data?.role.id && !isSelf) { setPendingValues(values); return; }
    await persist(values);
  }

  if (mode === "edit" && record.isLoading) return <div role="status" className="h-36 animate-pulse rounded-xl bg-white" />;
  if (mode === "edit" && (record.error || !record.data)) return <AuthMessage>{record.error instanceof ApiError && record.error.status === 403 ? "You don’t have permission to view this user." : "This user could not be found."}</AuthMessage>;
  if (mode === "edit" && record.data?.isPrincipal) return <AuthMessage tone="info">Principal details are managed from the institution overview.</AuthMessage>;
  if (mode === "edit" && record.data?.role.key === "teacher") return <AuthMessage tone="info">Teacher name, phone and role are managed through the Teachers section. User management can’t change a teacher’s profile.{viewer?.permissions.includes("teacher:read") && <><br /><Link to={`/institutions/${institutionId}/teachers`} className="mt-2 inline-block font-semibold text-brand">Open Teachers</Link></>}</AuthMessage>;

  const roleSelectDisabled = !canReadRoles || roles.isLoading || choices.length === 0 || (mode === "edit" && (isSelf || roleBeyondViewer));
  const pending = mode === "create" ? create.isPending : update.isPending;
  const pagesHref = `/institutions/${institutionId}/users`;

  return <div className="mx-auto max-w-[820px] space-y-5"><header><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Institution / Users</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">{mode === "create" ? "Add user" : "Edit user"}</h1><p className="mt-1 text-[11px] text-[#9294a6]">{mode === "create" ? "Create an account and send an invitation." : "Update this user’s details and access."}</p></header>
    <form onSubmit={form.handleSubmit(submit)} className="space-y-5 rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6" noValidate>
      {error && <AuthMessage>{error}</AuthMessage>}
      <AuthField label="Full name" autoComplete="name" registration={form.register("name")} error={form.formState.errors.name?.message} />
      {mode === "create" ? <AuthField label="Email address" type="email" autoComplete="email" registration={form.register("email")} error={form.formState.errors.email?.message} /> : <div><p className="mb-1.5 text-[10px] font-semibold text-[#4b4c5d]">Email address</p><div className="rounded-md border border-[#ececf3] bg-[#fafafd] px-3 py-3 text-[10px] text-[#77798b]">{record.data?.email}</div><p className="mt-1 text-[9px] text-[#9293a3]">Email can’t be changed after the account is created.</p></div>}
      <AuthField label="Phone number" type="tel" autoComplete="tel" registration={form.register("phone")} error={form.formState.errors.phone?.message} />
      <div><label htmlFor="user-role" className="mb-1.5 block text-[10px] font-semibold text-[#4b4c5d]">Role</label><select id="user-role" {...form.register("roleId")} disabled={roleSelectDisabled} className="h-10 w-full rounded-md border border-[#e5e5ed] bg-white px-3 text-[11px] outline-none focus:border-[#6c63e9] disabled:bg-[#fafafd] disabled:text-[#9293a3]"><option value="">Choose a role</option>{mode === "edit" && record.data && !choices.some((role) => role.id === record.data?.role.id) && <option value={record.data.role.id}>{record.data.role.name ?? "Current role"} (current)</option>}{choices.map((role) => { const disabled = role.permissions.some((permission) => !viewer?.permissions.includes(permission)); return <option key={role.id} value={role.id} disabled={disabled}>{role.name}{disabled ? " — exceeds your permissions" : ""}</option>; })}</select>
        {!canReadRoles && <p className="mt-1.5 text-[9px] text-[#7770bf]">A role can’t be chosen because your account doesn’t have role:read permission.</p>}
        {mode === "edit" && isSelf && <p className="mt-1.5 text-[9px] text-[#9293a3]">You can’t change your own role. Use Account settings to update your profile.</p>}
        {mode === "edit" && roleBeyondViewer && <p className="mt-1.5 text-[9px] text-[#9293a3]">You can’t manage this user because their role includes permissions you don’t hold.</p>}
        {roles.error && canReadRoles && <p role="alert" className="mt-1.5 text-[9px] text-[#b84343]">Role options couldn’t be loaded. Retry before saving.</p>}
        {form.formState.errors.roleId && <p role="alert" className="mt-1.5 text-[9px] text-[#b84343]">{form.formState.errors.roleId.message}</p>}
      </div>
      {mode === "create" && <AuthMessage tone="info">The user will receive an email invitation to set their password.</AuthMessage>}
      <div className="flex flex-col-reverse gap-2 border-t border-[#f1f1f5] pt-4 sm:flex-row sm:justify-end"><Link to={mode === "create" ? pagesHref : `/institutions/${institutionId}/users/${userId}`} className="inline-flex h-10 items-center justify-center rounded-md border border-[#e8e8ef] px-4 text-[10px] font-semibold text-[#6f7080] no-underline">Cancel</Link><div className="sm:w-[155px]"><AuthSubmitButton pending={pending}>{mode === "create" ? "Create user" : "Save changes"}</AuthSubmitButton></div></div>
    </form>
    <ConfirmDialog open={pendingValues !== null} title="Change user role?" description="Changing this role will sign the user out of all active sessions. They’ll need to sign in again." recordName={record.data?.name} confirmLabel={update.isPending ? "Saving…" : "Change role"} onCancel={() => setPendingValues(null)} onConfirm={() => { if (pendingValues) void persist(pendingValues).finally(() => setPendingValues(null)); }} />
  </div>;
}
