import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";
import { AcademicConfirmDialog, AcademicDataTable, AcademicDialog, AcademicPageHeader, getAcademicErrorMessage } from "@/shared/academic";
import { useDepartments, useDepartment, useActiveTeachers, useSubjects, useCatalogMutations } from "../hooks/catalog.hooks";
import type { Department, Subject, SubjectType, RecordStatus, CatalogFilters } from "../types";
import { departmentCreateSchema, departmentUpdateSchema, subjectCreateSchema, subjectUpdateSchema } from "../schemas/catalog.schemas";

type Kind = "departments" | "subjects";
type RecordItem = Department | Subject;
type FormValue = { name: string; code: string; status: RecordStatus; type: SubjectType; departmentId: string; headTeacherId: string };
const isSubject = (item: RecordItem): item is Subject => "type" in item;
const typeLabel: Record<SubjectType, string> = { theory: "Theory", practical: "Practical", language: "Language" };

export function CatalogPage({ kind }: { kind: Kind }) {
  const isSubjects = kind === "subjects";
  const { institutionId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 20)));
  const q = params.get("q") ?? "";
  const rawStatus = params.get("status");
  const status = rawStatus === "active" || rawStatus === "inactive" ? rawStatus : undefined;
  const typeParam = params.get("type");
  const type = typeParam === "theory" || typeParam === "practical" || typeParam === "language" ? typeParam : undefined;
  const departmentId = params.get("departmentId") ?? undefined;
  const canDepartmentRead = Boolean(user?.permissions.includes("department:read"));
  const filters: CatalogFilters = { page, limit, ...(q ? { q } : {}), ...(status ? { status } : {}), ...(isSubjects && type ? { type } : {}), ...(isSubjects && departmentId && canDepartmentRead ? { departmentId } : {}) };
  const departmentQuery = useDepartments(institutionId, { page: 1, limit: 100, status: "active" }, canDepartmentRead);
  const canManageHead = !isSubjects && Boolean(user?.permissions.includes("department:update") && user?.permissions.includes("teacher:read"));
  const headTeachers = useActiveTeachers(institutionId, canManageHead);
  const departments = useDepartments(institutionId, filters, !isSubjects && Boolean(user?.permissions.includes("department:read")));
  const subjects = useSubjects(institutionId, filters, isSubjects && Boolean(user?.permissions.includes("subject:read")));
  const list = isSubjects ? subjects : departments;
  const mutations = useCatalogMutations(institutionId);
  const [editing, setEditing] = useState<RecordItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<RecordItem | null>(null);
  const [form, setForm] = useState<FormValue>({ name: "", code: "", status: "active", type: "theory", departmentId: "", headTeacherId: "" });
  const [formError, setFormError] = useState("");
  const [success, setSuccess] = useState("");
  const editingDepartmentId = editing && isSubject(editing) ? editing.departmentId ?? undefined : undefined;
  const currentDepartment = useDepartment(institutionId, editingDepartmentId, canDepartmentRead);
  const canCreate = Boolean(user?.permissions.includes(isSubjects ? "subject:create" : "department:create"));
  const canUpdate = Boolean(user?.permissions.includes(isSubjects ? "subject:update" : "department:update"));
  const canDelete = Boolean(user?.permissions.includes(isSubjects ? "subject:delete" : "department:delete"));

  const setFilter = useCallback((key: string, value: string) => {
    setParams((previous) => { const next = new URLSearchParams(previous); if (value) next.set(key, value); else next.delete(key); if (key !== "page") next.delete("page"); return next; });
  }, [setParams]);
  function openCreate() { setEditing(null); setCreating(true); setForm({ name: "", code: "", status: "active", type: "theory", departmentId: "", headTeacherId: "" }); setFormError(""); }
  function openEdit(item: RecordItem) { setCreating(false); setEditing(item); setForm({ name: item.name, code: item.code, status: item.status, type: isSubject(item) ? item.type : "theory", departmentId: isSubject(item) ? item.departmentId ?? "" : "", headTeacherId: !isSubject(item) ? item.hodTeacherId ?? "" : "" }); setFormError(""); }
  const closeForm = () => { setCreating(false); setEditing(null); setFormError(""); };
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setFormError("");
    const code = form.code.trim().toUpperCase();
    const name = form.name.trim();
    const validation = isSubjects
      ? editing ? subjectUpdateSchema.safeParse({ name, code, type: form.type, departmentId: !canDepartmentRead && editing && isSubject(editing) ? editing.departmentId : form.departmentId || null, status: form.status }) : subjectCreateSchema.safeParse({ name, code, type: form.type, departmentId: form.departmentId || null })
      : editing ? departmentUpdateSchema.safeParse({ name, code, status: form.status }) : departmentCreateSchema.safeParse({ name, code });
    if (!validation.success) { setFormError(validation.error.issues[0]?.message ?? "Review the form fields and try again."); return; }
    const onError = (error: unknown) => setFormError(error instanceof ApiError && error.code === "DUPLICATE_CODE" ? "That code is already in use. Choose a different code." : getAcademicErrorMessage(error));
    const onSuccess = () => { setSuccess(`${isSubjects ? "Subject" : "Department"} ${editing ? "updated" : "created"}.`); closeForm(); };
    if (isSubjects) {
      const preservedDepartmentId = !canDepartmentRead && editing && isSubject(editing) ? editing.departmentId : form.departmentId || null;
      const input = { name, code, type: form.type, departmentId: preservedDepartmentId };
      if (editing) mutations.updateSubject.mutate({ recordId: editing.id, input: { ...input, status: form.status } }, { onSuccess, onError });
      else mutations.createSubject.mutate(input, { onSuccess, onError });
    } else if (editing) {
      try {
        await mutations.updateDepartment.mutateAsync({ recordId: editing.id, input: { name, code, status: form.status } });
        if (canManageHead && !isSubjects && !isSubject(editing) && form.headTeacherId !== (editing.hodTeacherId ?? "")) await mutations.setDepartmentHead.mutateAsync({ recordId: editing.id, teacherId: form.headTeacherId || null });
        onSuccess();
      } catch (error) { onError(error); }
    }
    else mutations.createDepartment.mutate({ name, code }, { onSuccess, onError });
  }
  const saving = mutations.createDepartment.isPending || mutations.updateDepartment.isPending || mutations.setDepartmentHead.isPending || mutations.createSubject.isPending || mutations.updateSubject.isPending;
  const columns = [
    { key: "name", header: isSubjects ? "Subject" : "Department", render: (item: RecordItem) => <div><p className="font-semibold text-ink">{item.name}</p><p className="mt-0.5 text-xs text-muted">{item.code}</p></div> },
    ...(isSubjects ? [{ key: "type", header: "Type", render: (item: RecordItem) => <span className="text-slate-600">{isSubject(item) ? typeLabel[item.type] : "—"}</span> }] : []),
    ...(isSubjects && canDepartmentRead ? [{ key: "department", header: "Department", render: (item: RecordItem) => <span className="text-slate-600">{isSubject(item) ? departmentQuery.data?.data.find((dept) => dept.id === item.departmentId)?.name ?? (item.departmentId ? "Department unavailable" : "Unassigned") : "—"}</span> }] : []),
    { key: "status", header: "Status", render: (item: RecordItem) => <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "active" ? "bg-green-50 text-green-800" : "bg-slate-100 text-slate-700"}`}>{item.status === "active" ? "Active" : "Inactive"}</span> },
    { key: "actions", header: "Actions", render: (item: RecordItem) => <div className="flex gap-2">{canUpdate && <button type="button" onClick={() => openEdit(item)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"><Pencil size={13} />Edit</button>}{canDelete && <button type="button" aria-label={`Delete ${item.name}`} onClick={() => setDeleting(item)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 size={13} />Delete</button>}</div> },
  ];
  const formOpen = creating || Boolean(editing);
  const deletePending = mutations.deleteDepartment.isPending || mutations.deleteSubject.isPending;
  function confirmDelete() {
    if (!deleting) return;
    const onSuccess = () => { setDeleting(null); setSuccess(`${isSubjects ? "Subject" : "Department"} deleted.`); };
    const onError = (error: unknown) => setFormError(getAcademicErrorMessage(error));
    if (isSubjects) mutations.deleteSubject.mutate(deleting.id, { onSuccess, onError }); else mutations.deleteDepartment.mutate(deleting.id, { onSuccess, onError });
  }

  return <div className="space-y-6">
    <AcademicPageHeader institutionId={institutionId} eyebrow="Academics" title={isSubjects ? "Subjects" : "Departments"} description={isSubjects ? "Maintain the subject catalogue used to build class timetables." : "Organise your institution into academic departments."} action={canCreate ? <button type="button" onClick={openCreate} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"><Plus size={16} />Add {isSubjects ? "subject" : "department"}</button> : undefined} />
    {success && <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{success}</div>}
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center">
      <DebouncedSearch key={q} label={`Search ${kind}`} value={q} placeholder={`Search ${kind}…`} onChange={(value) => setFilter("q", value)} />
      {isSubjects && <><label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-slate-600">Type<select aria-label="Filter by type" value={type ?? ""} onChange={(event) => setFilter("type", event.target.value)} className="bg-transparent text-sm text-ink"><option value="">All</option><option value="theory">Theory</option><option value="practical">Practical</option><option value="language">Language</option></select></label>{canDepartmentRead && <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-slate-600">Department<select aria-label="Filter by department" value={departmentId ?? ""} onChange={(event) => setFilter("departmentId", event.target.value)} className="max-w-40 bg-transparent text-sm text-ink"><option value="">All</option>{departmentQuery.data?.data.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label>}</>}
      <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-slate-600">Status<select aria-label="Filter by status" value={status ?? ""} onChange={(event) => setFilter("status", event.target.value)} className="bg-transparent text-sm text-ink"><option value="">All</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
    </div>
    <AcademicDataTable rows={list.data?.data ?? []} columns={columns} loading={list.isLoading} error={list.isError ? list.error instanceof ApiError && list.error.status === 403 ? "You don’t have permission to view these records." : list.error instanceof ApiError && list.error.status === 404 ? "This institution could not be found." : getAcademicErrorMessage(list.error) : undefined} onRetry={() => void list.refetch()} emptyTitle={`No ${kind} found`} emptyDescription={q || status || type || departmentId ? "Try changing your filters." : `Add a ${isSubjects ? "subject" : "department"} to get started.`} action={canCreate ? <button type="button" onClick={openCreate} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Add {isSubjects ? "subject" : "department"}</button> : undefined} page={page} limit={limit} total={list.data?.meta.total ?? 0} onPageChange={(next) => setFilter("page", String(next))} />
    {formOpen && <AcademicDialog open title={`${editing ? "Edit" : "Add"} ${isSubjects ? "subject" : "department"}`} onClose={saving ? () => undefined : closeForm}>
      <form noValidate onSubmit={submit} className="space-y-4">
        <Field label="Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} required maxLength={120} />
        <Field label="Code" value={form.code} onChange={(value) => setForm({ ...form, code: value.toUpperCase() })} required maxLength={40} />
        {isSubjects && <><label className="block text-sm font-medium text-slate-700">Type<select aria-label="Subject type" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as SubjectType })} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3"><option value="theory">Theory</option><option value="practical">Practical</option><option value="language">Language</option></select></label>{canDepartmentRead && <label className="block text-sm font-medium text-slate-700">Department<select aria-label="Subject department" value={form.departmentId} onChange={(event) => setForm({ ...form, departmentId: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3"><option value="">No department</option>{currentDepartment.data?.status === "inactive" && <option value={currentDepartment.data.id}>{currentDepartment.data.name} · Inactive (current)</option>}{departmentQuery.data?.data.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select>{currentDepartment.data?.status === "inactive" && <span className="mt-1 block text-xs text-amber-700">The current department is inactive. Select an active department to change it.</span>}</label>}</>}
        {editing && <label className="block text-sm font-medium text-slate-700">Status<select aria-label="Record status" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as RecordStatus })} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3"><option value="active">Active</option><option value="inactive">Inactive</option></select></label>}
        {editing && !isSubjects && canManageHead && !isSubject(editing) && <label className="block text-sm font-medium text-slate-700">Department head<select aria-label="Department head" value={form.headTeacherId} onChange={(event) => setForm({ ...form, headTeacherId: event.target.value })} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3"><option value="">No department head</option>{editing.hodTeacherId && !headTeachers.data?.data.some((teacher) => teacher.id === editing.hodTeacherId) && <option value={editing.hodTeacherId}>Current head · {editing.hodTeacherId.slice(-6)}</option>}{headTeachers.data?.data.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name} · {teacher.employeeNo}</option>)}</select>{headTeachers.error && <span role="alert" className="mt-1 block text-xs text-red-700">Active teachers could not be loaded. Retry before changing the department head.</span>}</label>}
        {formError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{formError}</p>}
        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={closeForm} disabled={saving} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold">Cancel</button><button disabled={saving} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : editing ? "Save changes" : `Add ${isSubjects ? "subject" : "department"}`}</button></div>
      </form>
    </AcademicDialog>}
    {deleting && <AcademicConfirmDialog open title={`Delete ${isSubjects ? "subject" : "department"}?`} description={formError || `Delete ${deleting.name}? If it is used by academic records, it cannot be removed.`} recordName={deleting.name} confirmLabel="Delete" destructive pending={deletePending} onCancel={() => { if (!deletePending) { setDeleting(null); setFormError(""); } }} onConfirm={confirmDelete} />}
  </div>;
}

function Field({ label, value, onChange, required, maxLength }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; maxLength: number }) {
  const id = `catalog-${label.toLowerCase()}`;
  return <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}{required && <span aria-hidden="true"> *</span>}<input id={id} required={required} maxLength={maxLength} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15" /></label>;
}

function DebouncedSearch({ label, value, placeholder, onChange }: { label: string; value: string; placeholder: string; onChange: (value: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => {
    const timeout = window.setTimeout(() => { if (text !== value) onChange(text); }, 300);
    return () => window.clearTimeout(timeout);
  }, [text, value, onChange]);
  return <label className="flex h-10 min-w-52 flex-1 items-center gap-2 rounded-lg border border-line px-3"><Search size={15} className="text-slate-400" /><span className="sr-only">{label}</span><input aria-label={label} value={text} onChange={(event) => setText(event.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>;
}
