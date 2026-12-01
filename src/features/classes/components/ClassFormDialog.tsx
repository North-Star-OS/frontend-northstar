import { useState } from "react";
import { useActiveTeachers, useDepartment, useDepartments } from "@/features/catalog";
import { ApiError } from "@/shared/api/ApiError";
import { AcademicDialog, getAcademicErrorMessage } from "@/shared/academic";
import { useClassMutations } from "../hooks/classes.hooks";
import type { SchoolClass } from "../types";
import { classCreateSchema, classUpdateSchema } from "../schemas/class.schema";

type Values = { name: string; section: string; term: number; level: string; capacity: number; departmentId: string; classTeacherId: string; coTeacherIds: string[]; room: string };
const initial: Values = { name: "", section: "", term: 0, level: "", capacity: 30, departmentId: "", classTeacherId: "", coTeacherIds: [], room: "" };

export function ClassFormDialog({ open, record, institutionId, yearId, yearLabel, term, institutionType, canReadDepartments, canReadTeachers, onClose, onSuccess }: {
  open: boolean; record?: SchoolClass; institutionId: string; yearId: string; yearLabel: string; term: number; institutionType: "school" | "college"; canReadDepartments: boolean; canReadTeachers: boolean; onClose: () => void; onSuccess: (term: number) => void;
}) {
  const mutations = useClassMutations(institutionId, record?.id);
  const departments = useDepartments(institutionId, { page: 1, limit: 100, status: "active" }, canReadDepartments);
  const currentDepartment = useDepartment(institutionId, record?.departmentId ?? undefined, canReadDepartments);
  const teachers = useActiveTeachers(institutionId, canReadTeachers);
  const [values, setValues] = useState<Values>(record ? { name: record.name, section: record.section, term: record.term, level: record.level, capacity: record.capacity, departmentId: record.departmentId ?? "", classTeacherId: record.classTeacherId ?? "", coTeacherIds: record.coTeacherIds, room: record.room ?? "" } : { ...initial, term });
  const [error, setError] = useState("");
  const pending = mutations.create.isPending || mutations.update.isPending;
  const set = <K extends keyof Values>(key: K, value: Values[K]) => setValues((current) => ({ ...current, [key]: value }));
  const teacherOptions = teachers.data?.data ?? [];
  const preservedTeacherIds = [...new Set([values.classTeacherId, ...values.coTeacherIds].filter(Boolean))].filter((id) => !teacherOptions.some((teacher) => teacher.id === id));
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const common = {
      name: values.name,
      section: values.section,
      level: values.level,
      capacity: Number(values.capacity),
      departmentId: canReadDepartments ? values.departmentId || null : record?.departmentId ?? null,
      classTeacherId: canReadTeachers ? values.classTeacherId || null : record?.classTeacherId ?? null,
      coTeacherIds: canReadTeachers ? values.coTeacherIds : record?.coTeacherIds ?? [],
      room: values.room || null,
    };
    if (!record && institutionType === "college" && Number(values.term) < 1) { setError("College term must be 1 or greater."); return; }
    const validation = record
      ? classUpdateSchema.safeParse({ ...common })
      : classCreateSchema.safeParse({ ...common, academicYearId: yearId, term: Number(values.term) });
    if (!validation.success) { setError(validation.error.issues[0]?.message ?? "Review the class details and try again."); return; }
    try {
      if (record) await mutations.update.mutateAsync({ targetClassId: record.id, input: common });
      else await mutations.create.mutateAsync({ ...common, academicYearId: yearId, term: Number(values.term) });
      onSuccess(Number(values.term));
    } catch (cause) { setError(cause instanceof ApiError && cause.code === "DUPLICATE_CLASS" ? "A class with the same name, section and term already exists in this year." : getAcademicErrorMessage(cause)); }
  }
  const field = "mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
  const teacherName = (id: string) => teacherOptions.find((item) => item.id === id)?.name ?? `Current teacher · ${id.slice(-6)}`;
  return <AcademicDialog open={open} title={record ? "Edit class" : "Add class"} onClose={pending ? () => undefined : onClose}>
    <form noValidate onSubmit={(event) => void submit(event)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-slate-700">Class name<input autoFocus aria-label="Class name" maxLength={100} required value={values.name} onChange={(event) => set("name", event.target.value)} className={field} /></label>
        <label className="block text-sm font-medium text-slate-700">Section<input aria-label="Section" maxLength={50} value={values.section} onChange={(event) => set("section", event.target.value)} className={field} /></label>
        <label className="block text-sm font-medium text-slate-700">Level<input aria-label="Level" maxLength={80} required value={values.level} onChange={(event) => set("level", event.target.value)} className={field} /></label>
        <label className="block text-sm font-medium text-slate-700">Capacity<input aria-label="Capacity" type="number" min={1} step={1} required value={values.capacity} onChange={(event) => set("capacity", Number(event.target.value))} className={field} /></label>
        {!record && <label className="block text-sm font-medium text-slate-700">Academic year<input aria-label="Class academic year" readOnly value={yearLabel} className={`${field} bg-slate-50`} /></label>}
        <label className="block text-sm font-medium text-slate-700">Term<input aria-label="Class term" type="number" min={institutionType === "school" ? 0 : 1} step={1} disabled={Boolean(record) || institutionType === "school"} value={values.term} onChange={(event) => set("term", Number(event.target.value))} className={`${field} disabled:bg-slate-50`} />{record && <span className="mt-1 block text-xs text-muted">Year and term are fixed after creation.</span>}</label>
        {canReadDepartments && <label className="block text-sm font-medium text-slate-700">Department<select aria-label="Class department" value={values.departmentId} onChange={(event) => set("departmentId", event.target.value)} className={field}><option value="">No department</option>{currentDepartment.data?.status === "inactive" && <option value={currentDepartment.data.id}>{currentDepartment.data.name} · Inactive (current)</option>}{departments.data?.data.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
        {canReadTeachers && <><label className="block text-sm font-medium text-slate-700">Class teacher<select aria-label="Class teacher" value={values.classTeacherId} onChange={(event) => set("classTeacherId", event.target.value)} className={field}><option value="">Unassigned</option>{preservedTeacherIds.filter((id) => id === values.classTeacherId).map((id) => <option key={id} value={id}>{teacherName(id)}</option>)}{teacherOptions.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.employeeNo}</option>)}</select></label><label className="block text-sm font-medium text-slate-700 sm:col-span-2">Co-teachers<select aria-label="Co-teachers" multiple value={values.coTeacherIds} onChange={(event) => set("coTeacherIds", Array.from(event.target.selectedOptions, (option) => option.value))} className="mt-1.5 min-h-28 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink">{preservedTeacherIds.filter((id) => id !== values.classTeacherId).map((id) => <option key={id} value={id}>{teacherName(id)}</option>)}{teacherOptions.filter((item) => item.id !== values.classTeacherId).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.employeeNo}</option>)}</select><span className="mt-1 block text-xs text-muted">Use Ctrl or Command to choose more than one teacher.</span></label></>}
        <label className="block text-sm font-medium text-slate-700 sm:col-span-2">Room<input aria-label="Room" maxLength={80} value={values.room} onChange={(event) => set("room", event.target.value)} className={field} /></label>
      </div>
      {!canReadDepartments && !record && <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-muted">Department options are hidden because your account doesn’t have department:read permission.</p>}
      {!canReadTeachers && <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-muted">Teacher assignment options are hidden because your account doesn’t have teacher:read permission.</p>}
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} disabled={pending} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold">Cancel</button><button disabled={pending || !yearId} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : record ? "Save changes" : "Add class"}</button></div>
    </form>
  </AcademicDialog>;
}
