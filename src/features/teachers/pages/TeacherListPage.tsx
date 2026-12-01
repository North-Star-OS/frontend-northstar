import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowUpRight, Plus, Search, Users } from "lucide-react";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";
import { AcademicDataTable, AcademicPageHeader, getAcademicErrorMessage } from "@/shared/academic";
import { useDepartments } from "@/features/catalog";
import { useTeachers } from "../hooks/teachers.hooks";
import type { Teacher, TeacherFilters } from "../types";

export function TeacherListPage() {
  const { institutionId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 20)));
  const q = params.get("q") ?? "";
  const statusParam = params.get("status");
  const status = statusParam === "active" || statusParam === "left" ? statusParam : undefined;
  const canReadDepartments = Boolean(user?.permissions.includes("department:read"));
  const departmentId = params.get("departmentId") ?? undefined;
  const filters: TeacherFilters = { page, limit, ...(q ? { q } : {}), ...(status ? { status } : {}), ...(departmentId && canReadDepartments ? { departmentId } : {}) };
  const query = useTeachers(institutionId, filters, Boolean(user?.permissions.includes("teacher:read")));
  const departments = useDepartments(institutionId, { page: 1, limit: 100, status: "active" }, canReadDepartments);
  const [search, setSearch] = useState(q);
  const setFilter = useCallback((key: string, value: string) => { setParams((previous) => { const next = new URLSearchParams(previous); if (value) next.set(key, value); else next.delete(key); if (key !== "page") next.delete("page"); return next; }); }, [setParams]);

  useEffect(() => { const timer = window.setTimeout(() => { if (search !== q) setFilter("q", search); }, 300); return () => window.clearTimeout(timer); }, [q, search, setFilter]);

  const canCreate = Boolean(user?.permissions.includes("teacher:create"));
  const columns = [
    { key: "teacher", header: "Teacher", render: (teacher: Teacher) => <div><Link to={`/institutions/${institutionId}/teachers/${teacher.id}`} className="font-semibold text-ink no-underline hover:text-brand">{teacher.name}</Link><p className="mt-0.5 text-xs text-muted">{teacher.email}</p></div> },
    { key: "employeeNo", header: "Employee no.", render: (teacher: Teacher) => <span className="text-sm text-slate-600">{teacher.employeeNo}</span> },
    { key: "department", header: "Department", render: (teacher: Teacher) => <span className="text-sm text-slate-600">{teacher.departmentId ? departments.data?.data.find((department) => department.id === teacher.departmentId)?.name ?? "Department unavailable" : "Unassigned"}</span> },
    { key: "status", header: "Status", render: (teacher: Teacher) => <div><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${teacher.status === "active" ? "bg-green-50 text-green-800" : "bg-slate-100 text-slate-700"}`}>{teacher.status === "left" ? "Left" : "Active"}</span><p className="mt-1 text-[11px] text-muted">Account {teacher.userStatus}</p></div> },
    { key: "view", header: "", className: "w-12", render: (teacher: Teacher) => <Link aria-label="Open teacher" to={`/institutions/${institutionId}/teachers/${teacher.id}`} className="grid size-8 place-items-center rounded-lg text-brand hover:bg-violet-50"><ArrowUpRight size={16} /></Link> },
  ];
  const error = query.error instanceof ApiError && query.error.status === 403 ? "You don’t have permission to view teachers. A teacher profile may be missing." : query.error instanceof ApiError && query.error.status === 404 ? "This institution could not be found." : query.error ? getAcademicErrorMessage(query.error) : undefined;
  return <div className="space-y-6">
    <AcademicPageHeader institutionId={institutionId} eyebrow="People" title="Teachers" description="Manage staff profiles, departments and sign-in invitations." action={canCreate ? <Link to={`/institutions/${institutionId}/teachers/new`} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-sm no-underline hover:bg-violet-700"><Plus size={16} />Add teacher</Link> : undefined} />
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center">
      <label className="flex h-10 min-w-52 flex-1 items-center gap-2 rounded-lg border border-line px-3"><Search size={15} className="text-slate-400"/><span className="sr-only">Search teachers</span><input aria-label="Search teachers" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or employee no.…" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></label>
      <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-slate-600">Status<select aria-label="Filter teachers by status" value={status ?? ""} onChange={(event) => setFilter("status", event.target.value)} className="bg-transparent text-sm text-ink"><option value="">All teachers</option><option value="active">Active</option><option value="left">Left</option></select></label>
      {canReadDepartments && <label className="flex h-10 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-slate-600">Department<select aria-label="Filter teachers by department" value={departmentId ?? ""} onChange={(event) => setFilter("departmentId", event.target.value)} className="max-w-44 bg-transparent text-sm text-ink"><option value="">All departments</option>{departments.data?.data.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}</select></label>}
    </div>
    <AcademicDataTable rows={query.data?.data ?? []} columns={columns} loading={query.isLoading} error={error} onRetry={() => void query.refetch()} emptyTitle="No teachers found" emptyDescription={q || status || departmentId ? "Try changing the search or filters." : "Add your first teacher profile to begin managing staff."} action={canCreate ? <Link to={`/institutions/${institutionId}/teachers/new`} className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white no-underline"><Users size={15} />Add teacher</Link> : undefined} page={page} limit={limit} total={query.data?.meta.total ?? 0} onPageChange={(next) => setFilter("page", String(next))} />
  </div>;
}
