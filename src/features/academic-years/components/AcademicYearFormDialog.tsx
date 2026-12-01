import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { AcademicYear } from "../types";
import { AcademicDialog } from "@/shared/academic";
import { academicYearSchema, type AcademicYearFormValues } from "../schemas/academicYear.schema";

export function AcademicYearFormDialog({ open, year, pending, error, onClose, onSave }: {
  open: boolean;
  year?: AcademicYear;
  pending: boolean;
  error?: string;
  onClose: () => void;
  onSave: (values: AcademicYearFormValues) => void;
}) {
  const { register, handleSubmit, formState: { errors } } = useForm<AcademicYearFormValues>({
    resolver: zodResolver(academicYearSchema),
    values: { name: year?.name ?? "", startDate: year?.startDate ?? "", endDate: year?.endDate ?? "" },
  });
  const fields = [
    { name: "name" as const, label: "Academic year name", type: "text", hint: "For example, 2026–27." },
    { name: "startDate" as const, label: "Start date", type: "date", hint: "The first day of this academic year." },
    { name: "endDate" as const, label: "End date", type: "date", hint: "Must be after the start date." },
  ];

  return <AcademicDialog open={open} title={year ? "Edit academic year" : "Create academic year"} onClose={pending ? () => undefined : onClose}>
    <form noValidate onSubmit={handleSubmit(onSave)} className="space-y-4">
      {fields.map((field) => {
        const message = errors[field.name]?.message;
        const inputId = `academic-year-${field.name}`;
        return <div key={field.name}><label htmlFor={inputId} className="block text-xs font-semibold text-slate-700">{field.label}</label><p id={`${inputId}-hint`} className="mt-1 text-xs text-muted">{field.hint}</p><input id={inputId} type={field.type} aria-invalid={Boolean(message)} aria-describedby={message ? `${inputId}-error` : `${inputId}-hint`} {...register(field.name)} className={`mt-2 h-11 w-full rounded-lg border bg-white px-3 text-sm text-ink outline-none transition focus:ring-2 ${message ? "border-red-400 focus:border-red-500 focus:ring-red-100" : "border-line focus:border-brand focus:ring-brand/15"}`} />{message && <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs text-red-700">{message}</p>}</div>;
      })}
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-800">{error}</p>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} disabled={pending} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold text-slate-700 disabled:opacity-50">Cancel</button><button type="submit" disabled={pending} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">{pending ? "Saving…" : year ? "Save changes" : "Create year"}</button></div>
    </form>
  </AcademicDialog>;
}
