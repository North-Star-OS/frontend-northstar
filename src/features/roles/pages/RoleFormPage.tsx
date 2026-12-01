import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { ApiError } from "@/shared/api/ApiError";
import { useCreateRole, useGrantablePermissions, useRole, useUpdateRole, type RoleInput } from "..";
import { roleSchema } from "../schemas/role.schema";
import { RolePermissionPicker } from "../components/RolePermissionPicker";
import { AuthMessage, AuthSubmitButton } from "@/features/auth";

type Values = { name: string; description: string; permissions: string[] };

export function RoleFormPage({ mode }: { mode: "create" | "edit" }) {
  const { institutionId = "", roleId = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { notify } = useSnackbar();
  const role = useRole(institutionId, roleId);
  const permissionQuery = useGrantablePermissions();
  const create = useCreateRole(institutionId);
  const update = useUpdateRole(institutionId, roleId);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<Values>({ resolver: zodResolver(roleSchema), defaultValues: { name: "", description: "", permissions: [] } });
  const selectedPermissions = useWatch({ control: form.control, name: "permissions" });

  useEffect(() => { if (mode === "edit" && role.data) form.reset({ name: role.data.name, description: role.data.description, permissions: role.data.permissions }); }, [form, mode, role.data]);
  const roleReadOnly = mode === "edit" && Boolean(role.data && (role.data.isSystem || role.data.permissions.some((item) => !user?.permissions.includes(item))));
  const isPending = mode === "create" ? create.isPending : update.isPending;

  async function submit(values: Values) {
    setServerError(null);
    const input: RoleInput = { name: values.name, description: values.description, permissions: values.permissions };
    try {
      const saved = mode === "create" ? await create.mutateAsync(input) : await update.mutateAsync(input);
      notify(mode === "create" ? "Role created." : "Role updated.");
      navigate(`/institutions/${institutionId}/roles/${saved.id}`, { replace: true });
    } catch (error) {
      setServerError(error instanceof ApiError && error.code === "ROLE_EXISTS" ? "A role with this name already exists." : error instanceof ApiError && error.code === "SYSTEM_ROLE_NAME" ? "Choose a name that isn’t reserved for a system role." : error instanceof ApiError ? error.message : "The role could not be saved.");
    }
  }

  if (mode === "edit" && role.isLoading) return <div role="status" className="h-32 animate-pulse rounded-xl bg-white" />;
  if (mode === "edit" && role.error) return <AuthMessage>{role.error instanceof ApiError && role.error.status === 403 ? "You don’t have permission to view this role." : "This role could not be loaded."}</AuthMessage>;
  if (mode === "edit" && roleReadOnly) return <div className="space-y-4"><AuthMessage tone="info">This role is read-only because it is a system role or contains permissions you don’t hold.</AuthMessage><Link to={`/institutions/${institutionId}/roles/${roleId}`} className="text-[10px] font-semibold text-[#625ad9]">Back to role details</Link></div>;

  return <div className="mx-auto max-w-[850px] space-y-5"><header><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Institution / Roles</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">{mode === "create" ? "Create role" : "Edit role"}</h1><p className="mt-1 text-[11px] text-[#9294a6]">Choose the permissions this role can use.</p></header>
    <form onSubmit={form.handleSubmit(submit)} className="space-y-5 rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6" noValidate>
      {serverError && <AuthMessage>{serverError}</AuthMessage>}
      <label className="block"><span className="mb-1.5 block text-[10px] font-semibold text-[#4b4c5d]">Role name</span><input {...form.register("name")} maxLength={100} className="h-10 w-full rounded-md border border-[#e5e5ed] px-3 text-[11px] outline-none focus:border-[#6c63e9]" />{form.formState.errors.name && <small className="mt-1 block text-[9px] text-[#b84343]">{form.formState.errors.name.message}</small>}</label>
      <label className="block"><span className="mb-1.5 block text-[10px] font-semibold text-[#4b4c5d]">Description</span><textarea {...form.register("description")} maxLength={500} rows={3} className="w-full rounded-md border border-[#e5e5ed] p-3 text-[11px] outline-none focus:border-[#6c63e9]" /></label>
      <section><div className="mb-3 flex items-center justify-between"><div><h2 className="text-[11px] font-semibold text-[#4b4c5d]">Permissions</h2><p className="mt-1 text-[9px] text-[#9293a3]">Only permissions available to your account are shown.</p></div><span className="text-[9px] text-[#9293a3]">{selectedPermissions.length} selected</span></div>
        {permissionQuery.isLoading ? <div role="status" className="h-24 animate-pulse rounded-lg bg-[#f6f6fa]" /> : permissionQuery.error ? <AuthMessage>{permissionQuery.error instanceof ApiError && permissionQuery.error.status === 403 ? "You need the role:read permission to load permissions that may be granted." : "Permissions could not be loaded."}</AuthMessage> : (permissionQuery.data?.length ?? 0) > 0 ? <RolePermissionPicker permissions={permissionQuery.data ?? []} selected={selectedPermissions} onChange={(values) => form.setValue("permissions", values, { shouldValidate: true })} /> : <AuthMessage tone="info">No permissions are available to assign.</AuthMessage>}
        {form.formState.errors.permissions && <p role="alert" className="mt-2 text-[9px] text-[#b84343]">{form.formState.errors.permissions.message}</p>}
      </section>
      <div className="flex flex-col-reverse gap-2 border-t border-[#f1f1f5] pt-4 sm:flex-row sm:justify-end"><Link to={mode === "create" ? `/institutions/${institutionId}/roles` : `/institutions/${institutionId}/roles/${roleId}`} className="inline-flex h-10 items-center justify-center rounded-md border border-[#e8e8ef] px-4 text-[10px] font-semibold text-[#6f7080] no-underline">Cancel</Link><div className="sm:w-[155px]"><AuthSubmitButton pending={isPending}>{mode === "create" ? "Create role" : "Save changes"}</AuthSubmitButton></div></div>
    </form>
  </div>;
}
