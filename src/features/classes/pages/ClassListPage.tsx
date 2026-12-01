import { useCallback, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowUpRight, Copy, Plus, Search } from "lucide-react";
import { useAuth } from "@/shared/auth/AuthContext";
import { useInstitution } from "@/features/institutions";
import { useAcademicYears } from "@/features/academic-years";
import { useDepartments } from "@/features/catalog";
import { useTeachers } from "@/features/teachers";
import { AcademicConfirmDialog, AcademicDataTable, AcademicDialog, AcademicPageHeader, getAcademicErrorMessage, useSelectedTerm, useSelectedYear } from "@/shared/academic";
import { ApiError } from "@/shared/api/ApiError";
import { useClasses, useClassMutations } from "../hooks/classes.hooks";
import type { ClassCopyReport, ClassFilters, SchoolClass } from "../types";
import { ClassFormDialog } from "../components/ClassFormDialog";

export function ClassListPage() {
  const { institutionId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const canReadYear = Boolean(user?.permissions.includes("academicYear:read"));
  const platform = user?.role.scope === "platform";
  const institutionQuery = useInstitution(institutionId, platform && Boolean(user?.permissions.includes("institution:read")));
  const institutionType = platform ? institutionQuery.data?.type : user?.institution?.type;
  const yearsQuery = useAcademicYears(institutionId, canReadYear && (!platform || Boolean(institutionType)), { page: 1, limit: 100 });
  const years = yearsQuery.data?.data ?? [];
  const { year, isReadOnly } = useSelectedYear(years);
  const { term: contextTerm } = useSelectedTerm(institutionType ?? "school");
  const academicYearId = canReadYear ? year?.id ?? "" : params.get("year") ?? "";
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 20)));
  const q = params.get("q") ?? "";
  const requestedTerm = Math.floor(Number(params.get("term") ?? contextTerm));
  const term = institutionType === "school" ? 0 : Number.isFinite(requestedTerm) ? Math.max(1, requestedTerm) : contextTerm;
  const rawStatus = params.get("status");
  const status = rawStatus === "active" || rawStatus === "archived" ? rawStatus : undefined;
  const canReadDepartment = Boolean(user?.permissions.includes("department:read"));
  const canReadTeacher = Boolean(user?.permissions.includes("teacher:read"));
  const departmentId = params.get("departmentId") ?? undefined;
  const filters: ClassFilters | undefined = academicYearId ? { academicYearId, page, limit, term, ...(q ? { q } : {}), ...(status ? { status } : {}), ...(departmentId && canReadDepartment ? { departmentId } : {}) } : undefined;
  const classes = useClasses(institutionId, filters, Boolean(user?.permissions.includes("class:read")));
  const departments = useDepartments(institutionId, { page: 1, limit: 100 }, canReadDepartment);
  const teachers = useTeachers(institutionId, { page: 1, limit: 100 }, canReadTeacher);
  const mutations = useClassMutations(institutionId);
  const [editing, setEditing] = useState<SchoolClass | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [copyOpen, setCopyOpen] = useState(false);
  const [copyFromYearId, setCopyFromYearId] = useState("");
  const [copyToYearId, setCopyToYearId] = useState("");
  const [copyReport, setCopyReport] = useState<ClassCopyReport | null>(null);
  const [copyError, setCopyError] = useState("");
  const [pendingAction, setPendingAction] = useState<{ kind: "archive" | "delete"; record: SchoolClass } | null>(null);
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const setFilter = useCallback((key: string, value: string) => { setParams((previous) => { const next = new URLSearchParams(previous); if (value) next.set(key, value); else next.delete(key); if (key !== "page") next.delete("page"); return next; }); }, [setParams]);
  const canCreate = Boolean(user?.permissions.includes("class:create") && !isReadOnly);
  const canUpdate = Boolean(user?.permissions.includes("class:update") && !isReadOnly);
  const canDelete = Boolean(user?.permissions.includes("class:delete") && !isReadOnly);
  const columns = [
    { key: "class", header: "Class", render: (record: SchoolClass) => <div><Link to={`/institutions/${institutionId}/classes/${record.id}?${params.toString()}`} className="font-semibold text-ink no-underline hover:text-brand">{record.name}{record.section ? ` · ${record.section}` : ""}</Link><p className="mt-0.5 text-xs text-muted">{record.level}{record.room ? ` · Room ${record.room}` : ""}</p></div> },
    { key: "classTeacher", header: "Class teacher", render: (record: SchoolClass) => <span className="text-sm text-slate-600">{record.classTeacherId ? teachers.data?.data.find((teacher) => teacher.id === record.classTeacherId)?.name ?? `Teacher · ${record.classTeacherId.slice(-6)}` : "Not assigned"}</span> },
    ...(canReadDepartment ? [{ key: "department", header: "Department", render: (record: SchoolClass) => <span className="text-sm text-slate-600">{record.departmentId ? departments.data?.data.find((department) => department.id === record.departmentId)?.name ?? `Department · ${record.departmentId.slice(-6)}` : "—"}</span> }] : []),
    { key: "strength", header: "Strength", render: (record: SchoolClass) => <span className="whitespace-nowrap text-sm font-semibold text-ink">{record.activeCount} <span className="font-normal text-muted">/ {record.capacity}</span></span> },
    { key: "status", header: "Status", render: (record: SchoolClass) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${record.status === "active" ? "bg-green-50 text-green-800" : "bg-slate-100 text-slate-700"}`}>{record.status === "active" ? "Active" : "Archived"}</span> },
    { key: "actions", header: "Actions", render: (record: SchoolClass) => <div className="flex gap-1.5">{canUpdate && <button type="button" onClick={() => setEditing(record)} className="h-8 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100">Edit</button>}{canUpdate && record.status === "active" && <button type="button" onClick={() => setPendingAction({ kind: "archive", record })} className="h-8 rounded-md px-2 text-xs font-semibold text-amber-800 hover:bg-amber-50">Archive</button>}{canDelete && <button type="button" onClick={() => setPendingAction({ kind: "delete", record })} className="h-8 rounded-md px-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>}<Link aria-label="Open class" to={`/institutions/${institutionId}/classes/${record.id}?${params.toString()}`} className="grid size-8 place-items-center rounded-md text-brand hover:bg-violet-50"><ArrowUpRight size={15} /></Link></div> },
  ];
  const activeYearOptions = years.filter((item) => item.status !== "closed");

  async function confirmAction() {
    if (!pendingAction) return;
    setActionError("");
    try {
      if (pendingAction.kind === "archive") { await mutations.update.mutateAsync({ targetClassId: pendingAction.record.id, input: { status: "archived" } }); setSuccess(`${pendingAction.record.name} archived.`); }
      else { await mutations.remove.mutateAsync(pendingAction.record.id); setSuccess(`${pendingAction.record.name} deleted.`); }
      setPendingAction(null);
    } catch (error) { setActionError(getAcademicErrorMessage(error)); }
  }
  async function copy() {
    setCopyError(""); setCopyReport(null);
    try { setCopyReport(await mutations.copy.mutateAsync({ fromYearId: copyFromYearId, toYearId: copyToYearId })); }
    catch (error) { setCopyError(getAcademicErrorMessage(error)); }
  }
  const noYear = canReadYear && yearsQuery.isSuccess && years.length === 0;
  const noYearAction = user?.permissions.includes("academicYear:create") ? <Link to={`/institutions/${institutionId}/academic-years`} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white no-underline">Create academic year</Link> : undefined;
  const listError = classes.error instanceof ApiError && classes.error.status === 403 ? "You don’t have permission to view classes. Teachers see only their assigned classes." : classes.error instanceof ApiError && classes.error.status === 404 ? "This class or academic year could not be found." : classes.error ? getAcademicErrorMessage(classes.error) : undefined;
  return <div className="space-y-6">
    <AcademicPageHeader institutionId={institutionId} eyebrow="Academics" title="Classes" description="Organise classes, sections, teaching staff and student capacity by academic year." action={<>{user?.permissions.includes("class:create") && <button type="button" disabled={!academicYearId || isReadOnly} onClick={() => { setEditing(null); setCreateOpen(true); }} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"><Plus size={16} />Add class</button>}{user?.permissions.includes("class:create") && canReadYear && years.length > 1 && <button type="button" onClick={() => { setCopyOpen(true); setCopyReport(null); setCopyError(""); }} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-slate-700"><Copy size={15} />Copy classes</button>}</>} />
    {success && <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900">{success}</div>}
    {noYear && <section className="rounded-2xl border border-line bg-white p-6"><h2 className="font-display text-lg font-bold text-ink">Create an academic year first</h2><p className="mt-1 text-sm text-muted">Classes belong to a school year. Create one before adding class records.</p>{noYearAction && <div className="mt-4">{noYearAction}</div>}</section>}
    {!noYear && <>
      {!academicYearId && <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">Choose an academic year in the context bar, or open a class link that includes its year.</div>}
      {institutionType === "college" && <label className="flex w-fit h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-slate-600">Term<input aria-label="Filter by term" type="number" min={1} value={term} onChange={(event) => setFilter("term", event.target.value)} className="w-16 bg-transparent text-sm text-ink outline-none" /></label>}
      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center"><label className="flex h-10 min-w-52 flex-1 items-center gap-2 rounded-lg border border-line px-3"><Search size={15} className="text-slate-400"/><span className="sr-only">Search classes</span><input aria-label="Search classes" value={q} onChange={(event) => setFilter("q", event.target.value)} placeholder="Search class or section…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>{canReadDepartment && <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-slate-600">Department<select aria-label="Filter by department" value={departmentId ?? ""} onChange={(event) => setFilter("departmentId", event.target.value)} className="max-w-40 bg-transparent text-sm text-ink"><option value="">All departments</option>{departments.data?.data.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label>}<label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-slate-600">Status<select aria-label="Filter classes by status" value={status ?? ""} onChange={(event) => setFilter("status", event.target.value)} className="bg-transparent text-sm text-ink"><option value="">All classes</option><option value="active">Active</option><option value="archived">Archived</option></select></label></div>
      <AcademicDataTable rows={classes.data?.data ?? []} columns={columns} loading={Boolean(academicYearId) && classes.isLoading} error={listError} onRetry={() => void classes.refetch()} emptyTitle="No classes found" emptyDescription={q || status || departmentId ? "Try changing your filters." : "Add classes for this year and term to begin setup."} action={canCreate && academicYearId && !isReadOnly ? <button type="button" onClick={() => { setEditing(null); setCreateOpen(true); }} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Add class</button> : undefined} page={page} limit={limit} total={classes.data?.meta.total ?? 0} onPageChange={(next) => setFilter("page", String(next))} />
    </>}
    <ClassFormDialog key={`${editing?.id ?? "new"}-${createOpen || Boolean(editing)}`} open={createOpen || Boolean(editing)} record={editing ?? undefined} institutionId={institutionId} yearId={academicYearId} yearLabel={year?.name ?? "Selected year"} term={term} institutionType={institutionType ?? "school"} canReadDepartments={canReadDepartment} canReadTeachers={canReadTeacher} onClose={() => { setCreateOpen(false); setEditing(null); }} onSuccess={(savedTerm) => { setCreateOpen(false); setEditing(null); setSuccess(editing ? "Class updated." : "Class created."); if (institutionType === "college") setFilter("term", String(savedTerm)); }} />
    <AcademicDialog open={copyOpen} title="Copy classes to another year" onClose={mutations.copy.isPending ? () => undefined : () => setCopyOpen(false)}>
      <div className="space-y-4"><p className="text-sm leading-6 text-muted">The backend copies class records and reports duplicates and teachers who are no longer active. Student enrollments are not copied.</p><label className="block text-sm font-medium text-slate-700">Source year<select aria-label="Source year" value={copyFromYearId} onChange={(event) => setCopyFromYearId(event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3"><option value="">Choose source year</option>{years.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.status}</option>)}</select></label><label className="block text-sm font-medium text-slate-700">Target open year<select aria-label="Target year" value={copyToYearId} onChange={(event) => setCopyToYearId(event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3"><option value="">Choose target year</option>{activeYearOptions.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.status}</option>)}</select></label>{copyError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{copyError}</p>}{copyReport && <div role="status" className="space-y-2 rounded-xl border border-line bg-slate-50 p-4 text-sm"><p className="font-semibold text-ink">Created {copyReport.created.length} classes; skipped {copyReport.skipped.length} duplicates.</p>{copyReport.skipped.map((item) => <p key={item.classId} className="text-xs text-muted">Skipped {item.name}{item.section ? ` · ${item.section}` : ""} (term {item.term}).</p>)}{copyReport.omittedTeachers.map((item, index) => <p key={`${item.classId}-${item.teacherId}-${index}`} className="text-xs text-amber-800">Omitted inactive teacher from {item.assignment === "classTeacher" ? "class teacher" : "co-teacher"} assignment ({item.teacherId.slice(-6)}).</p>)}</div>}<div className="flex justify-end gap-2"><button type="button" onClick={() => setCopyOpen(false)} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold">{copyReport ? "Done" : "Cancel"}</button><button type="button" disabled={!copyFromYearId || !copyToYearId || copyFromYearId === copyToYearId || mutations.copy.isPending || !user?.permissions.includes("class:create")} onClick={() => void copy()} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50">{mutations.copy.isPending ? "Copying…" : "Copy classes"}</button></div></div>
    </AcademicDialog>
    {pendingAction && <AcademicConfirmDialog open title={pendingAction.kind === "archive" ? "Archive class?" : "Delete class?"} description={pendingAction.kind === "archive" ? "Archived classes stay in history and can’t be edited. You can later delete only if the class has no academic records." : "Deletion permanently removes this class and its subject assignments. Classes with enrollments or academic records are blocked."} recordName={`${pendingAction.record.name}${pendingAction.record.section ? ` · ${pendingAction.record.section}` : ""}`} confirmLabel={pendingAction.kind === "archive" ? "Archive class" : "Delete class"} destructive={pendingAction.kind === "delete"} pending={mutations.update.isPending || mutations.remove.isPending} error={actionError} onCancel={() => setPendingAction(null)} onConfirm={() => void confirmAction()} />}
  </div>;
}

