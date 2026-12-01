import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { AcademicPageHeader, getAcademicErrorMessage } from "@/shared/academic";
import { useDepartment, useDepartments } from "@/features/catalog";
import { teacherSchema, type TeacherFormValues } from "../schemas/teacher.schema";
import { useTeacher, useTeacherMutations } from "../hooks/teachers.hooks";

const empty: TeacherFormValues = { name: "", email: "", phone: "", employeeNo: "", departmentId: "", joiningDate: "" };

export function TeacherFormPage({ mode }: { mode: "create" | "edit" }) {
  const { institutionId = "", teacherId = "" } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notify } = useSnackbar();
  const canReadDepartments = Boolean(user?.permissions.includes("department:read"));
  const teacher = useTeacher(institutionId, teacherId, mode === "edit");
  const departments = useDepartments(institutionId, { page: 1, limit: 100, status: "active" }, canReadDepartments);
  const currentDepartmentId = teacher.data?.departmentId ?? undefined;
  const currentDepartment = useDepartment(institutionId, currentDepartmentId, canReadDepartments);
  const mutations = useTeacherMutations(institutionId, teacherId);
  const [error, setError] = useState("");
  const form = useForm<TeacherFormValues>({ resolver: zodResolver(teacherSchema), defaultValues: empty });
  useEffect(() => {
    if (mode === "edit" && teacher.data) form.reset({ name: teacher.data.name, email: teacher.data.email, phone: teacher.data.phone ?? "", employeeNo: teacher.data.employeeNo, departmentId: teacher.data.departmentId ?? "", joiningDate: teacher.data.joiningDate.slice(0, 10) });
  }, [form, mode, teacher.data]);

  async function save(values: TeacherFormValues) {
    setError("");
    const input = { name: values.name.trim(), phone: values.phone.trim() || null, employeeNo: values.employeeNo.trim(), departmentId: values.departmentId || null, joiningDate: values.joiningDate };
    try {
      if (mode === "create") {
        const created = await mutations.create.mutateAsync({ ...input, email: values.email.trim().toLowerCase() });
        notify(created.inviteSent ? "Teacher added. Their invitation was sent." : "Teacher added. The invitation could not be sent yet.", created.inviteSent ? "success" : "warning");
        navigate(`/institutions/${institutionId}/teachers/${created.id}`, { replace: true });
      } else {
        await mutations.update.mutateAsync(input);
        notify("Teacher details updated.");
        navigate(`/institutions/${institutionId}/teachers/${teacherId}`, { replace: true });
      }
    } catch (cause) {
      setError(cause instanceof ApiError && cause.code === "DUPLICATE_EMAIL" ? "That email address already has an account." : cause instanceof ApiError && cause.code === "DUPLICATE_EMPLOYEE_NO" ? "That employee number is already in use." : getAcademicErrorMessage(cause));
    }
  }

  if (mode === "edit" && teacher.isLoading) return <div role="status" className="h-48 animate-pulse rounded-2xl bg-white" />;
  if (mode === "edit" && (teacher.error || !teacher.data)) return <section role="alert" className="rounded-2xl border border-line bg-white p-6 text-sm text-muted">{teacher.error instanceof ApiError && teacher.error.status === 403 ? "You don’t have permission to view this teacher." : teacher.error instanceof ApiError && teacher.error.status === 404 ? "This teacher was not found in this institution." : "Teacher details could not be loaded."}</section>;
  if (mode === "edit" && teacher.data?.status === "left") return <section className="rounded-2xl border border-line bg-white p-6"><h1 className="font-display text-xl font-bold text-ink">Teacher has left</h1><p className="mt-2 text-sm text-muted">Departed teacher records are read only.</p><Link to={`/institutions/${institutionId}/teachers/${teacherId}`} className="mt-4 inline-flex text-sm font-semibold text-brand">Return to teacher</Link></section>;

  const saving = mutations.create.isPending || mutations.update.isPending;
  const fieldClass = "mt-1.5 h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
  const errorText = (name: keyof TeacherFormValues) => form.formState.errors[name]?.message;
  function field(name: keyof TeacherFormValues, label: string, type = "text", disabled = false) {
    const message = errorText(name);
    const id = `teacher-${name}`;
    return <div><label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}</label><input id={id} type={type} disabled={disabled} aria-invalid={Boolean(message)} {...form.register(name)} className={`${fieldClass} disabled:bg-slate-50 disabled:text-muted`} />{message && <p role="alert" className="mt-1 text-xs text-red-700">{message}</p>}</div>;
  }
  return <div className="space-y-6">
    <AcademicPageHeader institutionId={institutionId} eyebrow="People" title={mode === "create" ? "Add teacher" : "Edit teacher"} description={mode === "create" ? "Create a teacher profile and send an invitation to sign in." : "Update this teacher’s employment and contact details."} />
    <form onSubmit={form.handleSubmit(save)} noValidate className="max-w-3xl space-y-5 rounded-2xl border border-line bg-white p-5 shadow-sm sm:p-7">
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">{field("name", "Full name")}{field("email", "Email address", "email", mode === "edit")}{field("phone", "Phone number", "tel")}{field("employeeNo", "Employee number")}{field("joiningDate", "Joining date", "date")}
        {canReadDepartments && <div><label htmlFor="teacher-departmentId" className="block text-sm font-medium text-slate-700">Department</label><select id="teacher-departmentId" {...form.register("departmentId")} className={fieldClass}><option value="">No department</option>{currentDepartment.data?.status === "inactive" && <option value={currentDepartment.data.id}>{currentDepartment.data.name} · Inactive (current)</option>}{departments.data?.data.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select>{departments.error && <p role="alert" className="mt-1 text-xs text-red-700">Departments could not be loaded. Retry before assigning a department.</p>}{currentDepartment.data?.status === "inactive" && <p className="mt-1 text-xs text-amber-700">This teacher’s current department is inactive. Choose an active department to change it.</p>}</div>}
      </div>
      {mode === "create" && <p className="rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 text-sm text-violet-900">The teacher will be created with an invited account. We’ll send an email invitation to set their password.</p>}
      {mode === "edit" && <p className="text-xs text-muted">Email is fixed after creation. Teacher status is managed with the Mark left action from the profile.</p>}
      <div className="flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:justify-end"><Link to={mode === "edit" ? `/institutions/${institutionId}/teachers/${teacherId}` : `/institutions/${institutionId}/teachers`} className="inline-flex h-10 items-center justify-center rounded-lg border border-line px-4 text-sm font-semibold text-slate-700 no-underline">Cancel</Link><button disabled={saving} className="h-10 rounded-lg bg-brand px-5 text-sm font-semibold text-white disabled:opacity-60">{saving ? "Saving…" : mode === "create" ? "Add teacher" : "Save changes"}</button></div>
    </form>
  </div>;
}
