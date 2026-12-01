import { useState } from "react";
import { Pencil, Plus, Trash2, Copy, UserRound } from "lucide-react";
import { useAuth } from "@/shared/auth/AuthContext";
import { useClasses } from "@/features/classes";
import { useSubjects, type Subject } from "@/features/catalog";
import { useTeachers } from "@/features/teachers";
import { ApiError } from "@/shared/api/ApiError";
import { AcademicConfirmDialog, AcademicDataTable, AcademicDialog, AsyncCombobox, type ComboOption, getAcademicErrorMessage } from "@/shared/academic";
import { useClassSubjectMutations, useClassSubjects } from "../hooks/classSubjects.hooks";
import type { AssignmentCopyReport, AssignmentInput, AssignmentTeacher, ClassSubjectAssignment, SubjectSummary, TeacherSummary } from "../types";
import { assignmentCreateSchema, assignmentUpdateSchema } from "../schemas/classSubject.schema";

function subjectSummary(value: ClassSubjectAssignment["subject"]): SubjectSummary | null { return typeof value === "string" ? null : value; }
function teacherSummary(value: AssignmentTeacher): TeacherSummary | null { return typeof value === "string" ? null : value; }

export function ClassSubjectsTab({ active, institutionId, classId, academicYearId, readOnly, classStatus }: { active: boolean; institutionId: string; classId: string; academicYearId: string; readOnly: boolean; classStatus: "active" | "archived" }) {
  const { user } = useAuth();
  const canReadSubjects = Boolean(user?.permissions.includes("subject:read"));
  const canReadTeachers = Boolean(user?.permissions.includes("teacher:read"));
  const canReadClasses = Boolean(user?.permissions.includes("class:read"));
  const canUpdate = Boolean(user?.permissions.includes("class:update") && !readOnly && classStatus === "active");
  const assignments = useClassSubjects(institutionId, classId, canReadClasses && active);
  const mutations = useClassSubjectMutations(institutionId, classId);
  const [formAssignment, setFormAssignment] = useState<ClassSubjectAssignment | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteAssignment, setDeleteAssignment] = useState<ClassSubjectAssignment | null>(null);
  const [copyOpen, setCopyOpen] = useState(false);
  const [sourceClassId, setSourceClassId] = useState("");
  const [copyReport, setCopyReport] = useState<AssignmentCopyReport | null>(null);
  const [copyError, setCopyError] = useState("");
  const [feedback, setFeedback] = useState("");

  const columns = [
    { key: "subject", header: "Subject", render: (record: ClassSubjectAssignment) => { const subject = subjectSummary(record.subject); return <div><p className="font-semibold text-ink">{subject?.name ?? `Subject · ${record.subject.toString().slice(-6)}`}</p><p className="mt-0.5 text-xs text-muted">{subject?.code ?? "Subject details unavailable"}{subject?.type ? ` · ${subject.type}` : ""}</p></div>; } },
    { key: "teachers", header: "Teachers", render: (record: ClassSubjectAssignment) => record.teacherIds.length ? <div className="flex flex-wrap gap-1.5">{record.teacherIds.map((teacher, index) => { const person = teacherSummary(teacher); return <span key={person?.id ?? `${record.id}-${index}`} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${person?.status === "left" ? "bg-amber-50 text-amber-900" : "bg-slate-100 text-slate-700"}`}><UserRound size={12} />{person?.name ?? `Teacher · ${String(teacher).slice(-6)}`}{person?.status === "left" && " · Inactive"}</span>; })}</div> : <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">Missing teacher</span> },
    { key: "periods", header: "Periods / week", render: (record: ClassSubjectAssignment) => <span className="text-sm font-semibold text-ink">{record.periodsPerWeek}</span> },
    { key: "elective", header: "Type", render: (record: ClassSubjectAssignment) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${record.isElective ? "bg-violet-50 text-violet-800" : "bg-slate-100 text-slate-700"}`}>{record.isElective ? "Elective" : "Compulsory"}</span> },
    { key: "actions", header: "Actions", render: (record: ClassSubjectAssignment) => canUpdate ? <div className="flex gap-1"><button type="button" onClick={() => { setFeedback(""); setFormAssignment(record); setFormOpen(true); }} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"><Pencil size={13} />Edit</button><button type="button" aria-label={`Remove ${subjectSummary(record.subject)?.name ?? "subject assignment"}`} onClick={() => setDeleteAssignment(record)} className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 size={13} />Remove</button></div> : <span className="text-xs text-muted">{readOnly ? "Read only" : classStatus === "archived" ? "Archived" : "—"}</span> },
  ];
  async function remove() {
    if (!deleteAssignment) return;
    setFeedback("");
    try { await mutations.remove.mutateAsync(deleteAssignment.id); setFeedback("Subject assignment removed."); setDeleteAssignment(null); }
    catch (error) { setFeedback(getAcademicErrorMessage(error)); }
  }
  async function copy() {
    setCopyError(""); setCopyReport(null);
    try { setCopyReport(await mutations.copy.mutateAsync(sourceClassId)); }
    catch (error) { setCopyError(getAcademicErrorMessage(error)); }
  }
  const listError = assignments.error instanceof ApiError && assignments.error.status === 403 ? "You don’t have permission to view class assignments." : assignments.error instanceof ApiError && assignments.error.status === 404 ? "This class was not found or is not assigned to your teacher account." : assignments.error ? getAcademicErrorMessage(assignments.error) : undefined;
  return <div className="space-y-4">
    {feedback && <p role={feedback.includes("could") || feedback.includes("not") ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm ${feedback.includes("could") || feedback.includes("not") ? "border-red-200 bg-red-50 text-red-800" : "border-green-200 bg-green-50 text-green-900"}`}>{feedback}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-bold text-ink">Subject assignments</h2><p className="mt-1 text-sm text-muted">Subjects, teaching staff and weekly periods for this class.</p></div>{canUpdate && <div className="flex gap-2"><button type="button" onClick={() => { setFormAssignment(null); setFeedback(""); setFormOpen(true); }} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand px-3 text-sm font-semibold text-white"><Plus size={15} />Add subject</button><button type="button" onClick={() => { setCopyOpen(true); setCopyReport(null); setCopyError(""); }} className="inline-flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-slate-700"><Copy size={14} />Copy assignments</button></div>}</div>
    <AcademicDataTable rows={assignments.data ?? []} columns={columns} loading={assignments.isLoading} error={listError} onRetry={() => void assignments.refetch()} emptyTitle="No subject assignments yet" emptyDescription={canUpdate ? "Add active subjects to define what this class studies." : "No subject assignments are available for this class."} action={canUpdate && canReadSubjects ? <button type="button" onClick={() => setFormOpen(true)} className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Add subject</button> : undefined} page={1} limit={100} total={assignments.data?.length ?? 0} onPageChange={() => undefined} />
    {formOpen && <AssignmentFormDialog key={formAssignment?.id ?? "create"} open assignment={formAssignment ?? undefined} institutionId={institutionId} classId={classId} canReadSubjects={canReadSubjects} canReadTeachers={canReadTeachers} onClose={() => setFormOpen(false)} onSuccess={(message) => { setFormOpen(false); setFeedback(message); }} />}
    {deleteAssignment && <AcademicConfirmDialog open title="Remove subject assignment?" description="This removes the subject from this class. Existing enrollments keep their selected elective history." recordName={subjectSummary(deleteAssignment.subject)?.name ?? "Subject assignment"} confirmLabel="Remove assignment" destructive pending={mutations.remove.isPending} onCancel={() => { if (!mutations.remove.isPending) setDeleteAssignment(null); }} onConfirm={() => void remove()} />}
    {copyOpen && <CopyAssignmentsDialog open institutionId={institutionId} targetClassId={classId} academicYearId={academicYearId} sourceClassId={sourceClassId} onSourceChange={setSourceClassId} report={copyReport} error={copyError} pending={mutations.copy.isPending} onClose={() => { if (!mutations.copy.isPending) setCopyOpen(false); }} onCopy={() => void copy()} />}
  </div>;
}

function AssignmentFormDialog({ open, assignment, institutionId, classId, canReadSubjects, canReadTeachers, onClose, onSuccess }: { open: boolean; assignment?: ClassSubjectAssignment; institutionId: string; classId: string; canReadSubjects: boolean; canReadTeachers: boolean; onClose: () => void; onSuccess: (message: string) => void }) {
  const mutations = useClassSubjectMutations(institutionId, classId);
  const [subjectSearch, setSubjectSearch] = useState("");
  const [subject, setSubject] = useState<ComboOption | null>(assignment ? { id: typeof assignment.subject === "string" ? assignment.subject : assignment.subject.id, label: typeof assignment.subject === "string" ? `Subject · ${assignment.subject.slice(-6)}` : `${assignment.subject.name} · ${assignment.subject.code}`, description: typeof assignment.subject === "string" ? undefined : assignment.subject.type } : null);
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherIds, setTeacherIds] = useState<string[]>(assignment?.teacherIds.map((teacher) => typeof teacher === "string" ? teacher : teacher.id) ?? []);
  const [periods, setPeriods] = useState(assignment?.periodsPerWeek ?? 1);
  const [isElective, setIsElective] = useState(assignment?.isElective ?? false);
  const [error, setError] = useState("");
  const subjects = useSubjects(institutionId, { page: 1, limit: 20, status: "active", ...(subjectSearch ? { q: subjectSearch } : {}) }, open && canReadSubjects && !assignment);
  const teachers = useTeachers(institutionId, { page: 1, limit: 20, status: "active", ...(teacherSearch ? { q: teacherSearch } : {}) }, open && canReadTeachers);
  const saving = mutations.create.isPending || mutations.update.isPending;
  const options: ComboOption[] = (subjects.data?.data ?? []).map((item: Subject) => ({ id: item.id, label: `${item.name} · ${item.code}`, description: item.type }));
  const currentTeacherIds = [...new Set(teacherIds)].filter((id) => !teachers.data?.data.some((teacher) => teacher.id === id));
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    const values = { ...(assignment ? {} : { subjectId: subject?.id ?? "" }), teacherIds, periodsPerWeek: Number(periods), isElective };
    const validation = assignment ? assignmentUpdateSchema.safeParse(values) : assignmentCreateSchema.safeParse(values);
    if (!validation.success) { setError(validation.error.issues[0]?.message ?? "Review the assignment details and try again."); return; }
    try {
      if (assignment) await mutations.update.mutateAsync({ assignmentId: assignment.id, input: { teacherIds, periodsPerWeek: Number(periods), isElective } });
      else await mutations.create.mutateAsync({ subjectId: subject!.id, teacherIds, periodsPerWeek: Number(periods), isElective } as AssignmentInput);
      onSuccess(assignment ? "Subject assignment updated." : teacherIds.length ? "Subject assigned to this class." : "Subject assigned. A teacher still needs to be assigned.");
    } catch (cause) { setError(getAcademicErrorMessage(cause)); }
  }
  const currentTeacher = (value: AssignmentTeacher) => typeof value === "string" ? { id: value, name: `Teacher · ${value.slice(-6)}`, employeeNo: "", status: "unknown" } : value;
  return <AcademicDialog open={open} title={assignment ? "Edit subject assignment" : "Add subject assignment"} onClose={saving ? () => undefined : onClose}>
    <form onSubmit={(event) => void submit(event)} noValidate className="space-y-4">
      {!assignment && <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Subject</label>{canReadSubjects ? <AsyncCombobox label="Search active subjects" value={subject} options={options} loading={subjects.isLoading} onSearch={setSubjectSearch} onChange={setSubject} placeholder="Search by subject name or code" emptyMessage="No active subjects match this search." /> : <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">Subject choices need subject:read permission. Ask an administrator to assign this subject.</p>}</div>}
      {assignment && <div><p className="text-sm font-medium text-slate-700">Subject</p><p className="mt-1.5 rounded-lg border border-line bg-slate-50 px-3 py-3 text-sm font-semibold text-ink">{subject?.label}</p><p className="mt-1 text-xs text-muted">Subject can’t be changed after assignment.</p></div>}
      <label className="block text-sm font-medium text-slate-700">Periods per week<input aria-label="Periods per week" type="number" min={1} step={1} value={periods} onChange={(event) => setPeriods(Number(event.target.value))} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/15" /></label>
      <label className="flex items-center gap-3 rounded-lg border border-line px-3 py-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={isElective} onChange={(event) => setIsElective(event.target.checked)} className="size-4 accent-violet-600" />This is an elective subject</label>
      {canReadTeachers ? <section><label htmlFor="assignment-teacher-search" className="block text-sm font-medium text-slate-700">Assigned teachers <span className="font-normal text-muted">(optional)</span></label><div className="mt-1.5 flex items-center gap-2 rounded-lg border border-line px-3"><input id="assignment-teacher-search" value={teacherSearch} onChange={(event) => setTeacherSearch(event.target.value)} placeholder="Search active teachers…" className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none"/><span className="text-xs text-muted">{teachers.isLoading ? "Loading" : `${teachers.data?.data.length ?? 0}`}</span></div><div className="mt-2 max-h-40 space-y-1 overflow-auto rounded-lg border border-line p-2">{currentTeacherIds.map((id) => { const current = currentTeacher(assignment?.teacherIds.find((teacher) => (typeof teacher === "string" ? teacher : teacher.id) === id) ?? id); const checked = teacherIds.includes(id); return <TeacherChoice key={id} name={`${current.name} · Current`} detail={current.status === "left" ? "Inactive teacher · remove before saving" : "Current assignment"} checked={checked} disabled={false} onChange={() => setTeacherIds((selected) => checked ? selected.filter((item) => item !== id) : [...selected, id])} />; })}{teachers.data?.data.map((teacher) => <TeacherChoice key={teacher.id} name={teacher.name} detail={teacher.employeeNo} checked={teacherIds.includes(teacher.id)} disabled={teacher.status !== "active"} onChange={() => setTeacherIds((selected) => selected.includes(teacher.id) ? selected.filter((id) => id !== teacher.id) : [...selected, teacher.id])} />)}{!teachers.isLoading && !currentTeacherIds.length && !teachers.data?.data.length && <p className="px-2 py-3 text-xs text-muted">No active teachers match this search. This assignment can be saved without a teacher.</p>}</div></section> : <p className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-muted">Teacher choices are hidden because your account doesn’t have teacher:read permission. You may still save the assignment without a teacher.</p>}
      {!teacherIds.length && <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">No teacher is assigned yet. The assignment will be marked as needing a teacher.</p>}
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} disabled={saving} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold">Cancel</button><button disabled={saving || (!assignment && (!subject || !canReadSubjects))} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : assignment ? "Save changes" : "Assign subject"}</button></div>
    </form>
  </AcademicDialog>;
}

function TeacherChoice({ name, detail, checked, disabled, onChange }: { name: string; detail: string; checked: boolean; disabled: boolean; onChange: () => void }) {
  return <label className={`flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 text-sm ${disabled ? "bg-slate-50 text-muted" : "hover:bg-violet-50"}`}><input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} className="size-4 accent-violet-600"/><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{name}</span><span className="block truncate text-xs text-muted">{detail}</span></span></label>;
}

function CopyAssignmentsDialog({ open, institutionId, targetClassId, academicYearId, sourceClassId, onSourceChange, report, error, pending, onClose, onCopy }: { open: boolean; institutionId: string; targetClassId: string; academicYearId: string; sourceClassId: string; onSourceChange: (value: string) => void; report: AssignmentCopyReport | null; error: string; pending: boolean; onClose: () => void; onCopy: () => void }) {
  const { user } = useAuth();
  const classes = useClasses(institutionId, { academicYearId, page: 1, limit: 100 }, open && Boolean(user?.permissions.includes("class:read")));
  const sourceAssignments = useClassSubjects(institutionId, sourceClassId, open && Boolean(sourceClassId && user?.permissions.includes("class:read")));
  const choices = (classes.data?.data ?? []).filter((item) => item.id !== targetClassId);
  const skippedName = (subjectId: string) => sourceAssignments.data?.find((item) => { const subject = subjectSummary(item.subject); return subject?.id === subjectId; });
  const teacherName = (teacherId: string) => {
    for (const assignment of sourceAssignments.data ?? []) {
      const teacher = assignment.teacherIds.map(teacherSummary).find((item) => item?.id === teacherId);
      if (teacher) return teacher.name;
    }
    return `Teacher · ${teacherId.slice(-6)}`;
  };
  return <AcademicDialog open={open} title="Copy subject assignments" onClose={pending ? () => undefined : onClose}>
    <div className="space-y-4"><p className="text-sm leading-6 text-muted">Copy another class’s active subjects and weekly periods. Existing subject assignments are skipped; teachers who are no longer active are omitted.</p><label className="block text-sm font-medium text-slate-700">Source class<select aria-label="Source class" value={sourceClassId} onChange={(event) => onSourceChange(event.target.value)} className="mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3"><option value="">Choose a class</option>{choices.map((item) => <option key={item.id} value={item.id}>{item.name}{item.section ? ` · ${item.section}` : ""} · Term {item.term}</option>)}</select></label>{classes.error && <p role="alert" className="text-xs text-red-700">Source classes could not be loaded.</p>}{sourceAssignments.isError && <p role="alert" className="text-xs text-red-700">Source assignments could not be loaded.</p>}{error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}{report && <div role="status" className="space-y-2 rounded-xl border border-line bg-slate-50 p-4 text-sm"><p className="font-semibold text-ink">Added {report.created.length}; skipped {report.skipped.length} existing subjects; omitted {report.omittedTeachers.length} inactive teacher assignments.</p>{report.skipped.map((item) => { const assignment = skippedName(item.subjectId); const subject = assignment && subjectSummary(assignment.subject); return <p key={item.classSubjectId} className="text-xs text-muted">Skipped {subject?.name ?? `subject ${item.subjectId.slice(-6)}`} because it is already assigned.</p>; })}{report.omittedTeachers.map((item, index) => <p key={`${item.classSubjectId}-${item.teacherId}-${index}`} className="text-xs text-amber-800">Omitted {teacherName(item.teacherId)} because they are no longer active.</p>)}</div>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="h-10 rounded-lg border border-line px-4 text-sm font-semibold">{report ? "Done" : "Cancel"}</button><button type="button" onClick={onCopy} disabled={!sourceClassId || pending || !user?.permissions.includes("class:update") || choices.length === 0} className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50">{pending ? "Copying…" : "Copy assignments"}</button></div></div>
  </AcademicDialog>;
}
