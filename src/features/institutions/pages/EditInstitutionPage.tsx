import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "react-router";
import { ApiError } from "@/shared/api/ApiError";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { AuthField } from "@/features/auth";
import { AuthMessage, AuthSubmitButton } from "@/features/auth";
import { useInstitution, useUpdateInstitution } from "..";
import { editInstitutionSchema } from "../schemas/institution.schema";

type Values = { name: string; type: "school" | "college"; email: string; phone: string };

export function EditInstitutionPage() {
  const { institutionId = "" } = useParams();
  const institution = useInstitution(institutionId);
  const update = useUpdateInstitution(institutionId);
  const navigate = useNavigate();
  const { notify } = useSnackbar();
  const form = useForm<Values>({ resolver: zodResolver(editInstitutionSchema), defaultValues: { name: "", type: "school", email: "", phone: "" } });
  useEffect(() => { if (institution.data) form.reset({ name: institution.data.name, type: institution.data.type, email: institution.data.email ?? "", phone: institution.data.phone ?? "" }); }, [form, institution.data]);

  async function submit(values: Values) {
    try {
      const saved = await update.mutateAsync({ name: values.name, type: values.type, email: values.email.trim() || null, phone: values.phone.trim() || null });
      notify("Institution details updated.");
      navigate(`/institutions/${saved.id}`, { replace: true });
    } catch { /* Mutation state below preserves the form and exposes its error. */ }
  }

  if (institution.isLoading) return <div role="status" className="h-36 animate-pulse rounded-xl bg-white" />;
  if (institution.error || !institution.data) return <AuthMessage>{institution.error instanceof ApiError && institution.error.status === 403 ? "You don’t have permission to view this institution." : "This institution could not be found."}</AuthMessage>;

  return <div className="mx-auto max-w-[820px] space-y-5"><header><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Institution / Overview</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">Edit institution</h1><p className="mt-1 text-[11px] text-[#9294a6]">Update the institution’s contact and display details.</p></header><form onSubmit={form.handleSubmit(submit)} className="space-y-4 rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6" noValidate>
    {update.error && <AuthMessage>{update.error instanceof ApiError ? update.error.message : "The institution could not be updated. Your entered values are still here."}</AuthMessage>}
    <div><p className="mb-1.5 text-[10px] font-semibold text-[#4b4c5d]">Institution code</p><div className="rounded-md border border-[#ececf3] bg-[#fafafd] px-3 py-3 text-[10px] text-[#77798b]">{institution.data.code}</div><p className="mt-1 text-[9px] text-[#9293a3]">The institution code can’t be changed.</p></div>
    <AuthField label="Institution name" registration={form.register("name")} error={form.formState.errors.name?.message} />
    <label className="block"><span className="mb-1.5 block text-[10px] font-semibold text-[#4b4c5d]">Type</span><select {...form.register("type")} className="h-10 w-full rounded-md border border-[#e5e5ed] bg-white px-3 text-[11px]"><option value="school">School</option><option value="college">College</option></select></label>
    <div className="grid gap-4 sm:grid-cols-2"><AuthField label="Email" type="email" registration={form.register("email")} error={form.formState.errors.email?.message} /><AuthField label="Phone" type="tel" registration={form.register("phone")} error={form.formState.errors.phone?.message} /></div>
    <p className="text-[9px] text-[#9293a3]">Institution status is managed separately and can’t be changed here.</p>
    <div className="flex flex-col-reverse gap-2 border-t border-[#f1f1f5] pt-4 sm:flex-row sm:justify-end"><Link to={`/institutions/${institutionId}`} className="inline-flex h-10 items-center justify-center rounded-md border border-[#e8e8ef] px-4 text-[10px] font-semibold text-[#6f7080] no-underline">Cancel</Link><div className="sm:w-[160px]"><AuthSubmitButton pending={update.isPending}>Save changes</AuthSubmitButton></div></div>
  </form></div>;
}
