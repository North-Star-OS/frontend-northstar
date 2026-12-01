import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { useCreateInstitution } from "..";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { ApiError } from "@/shared/api/ApiError";
import { AuthField } from "@/features/auth";
import { AuthMessage, AuthSubmitButton } from "@/features/auth";
import { createInstitutionSchema } from "../schemas/institution.schema";

type Values = { name: string; code: string; type: "school" | "college"; email: string; phone: string; principalName: string; principalEmail: string; principalPhone: string };

export function CreateInstitutionPage() {
  const mutation = useCreateInstitution();
  const navigate = useNavigate();
  const { notify } = useSnackbar();
  const form = useForm<Values>({ resolver: zodResolver(createInstitutionSchema), defaultValues: { name: "", code: "", type: "school", email: "", phone: "", principalName: "", principalEmail: "", principalPhone: "" } });
  const error = mutation.error;

  async function submit(values: Values) {
    try {
      const institution = await mutation.mutateAsync({ name: values.name, code: values.code.trim().toUpperCase(), type: values.type, ...(values.email.trim() ? { email: values.email.trim() } : {}), ...(values.phone.trim() ? { phone: values.phone.trim() } : {}), principal: { name: values.principalName, email: values.principalEmail, ...(values.principalPhone.trim() ? { phone: values.principalPhone.trim() } : {}) } });
      notify(institution.inviteSent ? "Institution created and principal invitation sent." : "Institution created, but the principal invitation email could not be sent.", institution.inviteSent ? "success" : "warning");
      navigate(`/institutions/${institution.id}`, { replace: true });
    } catch { /* Mutation state shows the backend error and preserves all form values. */ }
  }

  return <div className="mx-auto max-w-[900px] space-y-5"><header><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Platform / Institutions</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px]">Add an institution</h1><p className="mt-1 text-[11px] text-[#9294a6]">Create a school or college and invite its principal.</p></header>
    <form onSubmit={form.handleSubmit(submit)} className="space-y-5 rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6" noValidate>
      {error && <AuthMessage>{error instanceof ApiError && ["DUPLICATE_EMAIL", "DUPLICATE_INSTITUTION_OR_EMAIL"].includes(error.code) ? "The institution code or principal email is already in use. Check both values and try again." : error instanceof ApiError ? error.message : "The institution could not be created. Your entered values are still here."}</AuthMessage>}
      <section className="space-y-4"><div className="border-b border-[#f1f1f5] pb-3"><h2 className="font-display text-[12px] font-bold">Institution details</h2><p className="mt-1 text-[9px] text-[#9293a3]">Basic information used in the platform directory.</p></div>
        <AuthField label="Institution name" registration={form.register("name")} error={form.formState.errors.name?.message} />
        <div className="grid gap-4 sm:grid-cols-2"><AuthField label="Institution code" registration={form.register("code")} error={form.formState.errors.code?.message} /><label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-[#4b4c5d]">Type</span><select {...form.register("type")} className="h-11 w-full rounded-[7px] border border-[#e5e5ed] bg-white px-3 text-[12px] outline-none focus:border-[#6c63e9]"><option value="school">School</option><option value="college">College</option></select>{form.formState.errors.type && <small className="mt-1 block text-[10px] text-[#b84343]">{form.formState.errors.type.message}</small>}</label></div>
        <div className="grid gap-4 sm:grid-cols-2"><AuthField label="Institution email (optional)" type="email" registration={form.register("email")} error={form.formState.errors.email?.message} /><AuthField label="Phone (optional)" type="tel" registration={form.register("phone")} error={form.formState.errors.phone?.message} /></div>
      </section>
      <section className="space-y-4"><div className="border-b border-[#f1f1f5] pb-3"><h2 className="font-display text-[12px] font-bold">Principal details</h2><p className="mt-1 text-[9px] text-[#9293a3]">An invitation link will be sent to the principal’s email.</p></div>
        <AuthField label="Principal name" registration={form.register("principalName")} error={form.formState.errors.principalName?.message} />
        <div className="grid gap-4 sm:grid-cols-2"><AuthField label="Principal email" type="email" autoComplete="email" registration={form.register("principalEmail")} error={form.formState.errors.principalEmail?.message} /><AuthField label="Principal phone (optional)" type="tel" registration={form.register("principalPhone")} error={form.formState.errors.principalPhone?.message} /></div>
      </section>
      <div className="flex flex-col-reverse gap-2 border-t border-[#f1f1f5] pt-4 sm:flex-row sm:justify-end"><Link to="/admin/institutions" className="inline-flex h-10 items-center justify-center rounded-md border border-[#e8e8ef] px-4 text-[10px] font-semibold text-[#6f7080] no-underline">Cancel</Link><div className="sm:w-[190px]"><AuthSubmitButton pending={mutation.isPending}>Create institution</AuthSubmitButton></div></div>
    </form>
  </div>;
}
