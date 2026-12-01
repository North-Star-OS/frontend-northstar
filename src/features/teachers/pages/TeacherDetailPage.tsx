import { useState } from "react";
import { Link, useParams } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { ApiError } from "@/shared/api/ApiError";
import { AcademicConfirmDialog, AcademicPageHeader, getAcademicErrorMessage } from "@/shared/academic";
import { useDepartment } from "@/features/catalog";
import { useTeacher, useTeacherMutations } from "../hooks/teachers.hooks";

export function TeacherDetailPage() {
  const { institutionId = "", teacherId = "" } = useParams();
  const { user } = useAuth();
  const { notify } = useSnackbar();
  const teacher = useTeacher(institutionId, teacherId, Boolean(user?.permissions.includes("teacher:read")));
  const canReadDepartment = Boolean(user?.permissions.includes("department:read"));
  const department = useDepartment(institutionId, teacher.data?.departmentId ?? undefined, canReadDepartment);
  const mutations = useTeacherMutations(institutionId, teacherId);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [error, setError] = useState("");
  async function markLeft() {
    setError("");
    try { await mutations.leave.mutateAsync(); setLeaveOpen(false); notify("Teacher marked as left. Sign-in access has been stopped."); }
    catch (cause) { setError(getAcademicErrorMessage(cause)); }
  }
  if (teacher.isLoading) return <div role="status" className="h-48 animate-pulse rounded-2xl bg-white" />;
  if (teacher.error || !teacher.data) return <section role="alert" className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">{teacher.error instanceof ApiError && teacher.error.status === 403 ? "You don’t have permission to view teachers. A teacher profile may be missing." : teacher.error instanceof ApiError && teacher.error.status === 404 ? "This teacher is not assigned to this institution or could not be found." : "Teacher details could not be loaded."}</section>;
  const record = teacher.data;
  const canUpdate = Boolean(user?.permissions.includes("teacher:update"));
  return <div className="space-y-6">
    <AcademicPageHeader institutionId={institutionId} eyebrow="Teachers" title={record.name} description={`${record.employeeNo} · ${record.status === "active" ? "Active teacher" : "Left institution"}`} action={<>{canUpdate && record.status === "active" && <Link to={`/institutions/${institutionId}/teachers/${teacherId}/edit`} className="inline-flex h-10 items-center justify-center rounded-lg border border-line bg-white px-4 text-sm font-semibold text-slate-700 no-underline">Edit details</Link>}{canUpdate && record.status === "active" && <button type="button" onClick={() => { setError(""); setLeaveOpen(true); }} className="h-10 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700">Mark left</button>}</>} />
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-muted">Employment profile</p><h2 className="mt-1 font-display text-lg font-bold text-ink">Teacher details</h2></div><span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${record.status === "active" ? "bg-green-50 text-green-800" : "bg-slate-100 text-slate-700"}`}>{record.status === "active" ? "Active" : "Left"}</span></div><dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"><Info label="Email" value={record.email} /><Info label="Phone" value={record.phone || "Not provided"} /><Info label="Employee number" value={record.employeeNo} /><Info label="Department" value={canReadDepartment ? department.data?.name ?? (record.departmentId ? "Department unavailable" : "Unassigned") : "Not available to your account"} /><Info label="Joining date" value={new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(record.joiningDate))} /><Info label="Account access" value={record.userStatus} /></dl></section>
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7"><h2 className="font-display text-base font-bold text-ink">Class assignments</h2><p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">The backend does not provide a teacher assignments list yet, so assignments can’t be shown here. The leave action still checks assignments and department head status before disabling sign-in.</p></section>
    <AcademicConfirmDialog open={leaveOpen} title="Mark teacher as left?" description="This immediately disables the teacher’s sign-in. The action is blocked while class assignments remain or while this teacher heads a department." recordName={record.name} confirmLabel={mutations.leave.isPending ? "Updating…" : "Mark left"} pending={mutations.leave.isPending} destructive error={error} onCancel={() => { if (!mutations.leave.isPending) setLeaveOpen(false); }} onConfirm={() => void markLeft()} />
  </div>;
}

function Info({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs font-medium text-muted">{label}</dt><dd className="mt-1 break-words text-sm font-semibold text-ink">{value}</dd></div>; }
