import { useCallback, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { CalendarRange, Check, Pencil, Plus, X } from "lucide-react";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";
import { AcademicConfirmDialog, AcademicDataTable, AcademicPageHeader, getAcademicErrorMessage, YearStatusBadge } from "@/shared/academic";
import { useAcademicYearMutations, useAcademicYears } from "..";
import type { AcademicYear } from "../types";
import { AcademicYearFormDialog } from "../components/AcademicYearFormDialog";
import { YearSearchInput } from "../components/YearSearchInput";
import type { AcademicYearFormValues } from "../schemas/academicYear.schema";

type DialogState = { kind: "create" } | { kind: "edit"; year: AcademicYear } | { kind: "activate" | "close" | "delete"; year: AcademicYear } | null;

function listError(error: unknown) {
  if (error instanceof ApiError && error.status === 403) return "You don’t have permission to view academic years.";
  if (error instanceof ApiError && error.status === 404) return "This institution or academic year could not be found.";
  return getAcademicErrorMessage(error);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

export function AcademicYearsPage() {
  
  const { institutionId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const limit = Math.min(100, Math.max(1, Number(params.get("limit") ?? 20)));
  const q = params.get("q") ?? "";
  const statusValue = params.get("status");
  const status = statusValue === "draft" || statusValue === "active" || statusValue === "closed" ? statusValue : undefined;
  const years = useAcademicYears(institutionId, Boolean(user?.permissions.includes("academicYear:read")), { page, limit, ...(q ? { q } : {}), ...(status ? { status } : {}) });
  const mutations = useAcademicYearMutations(institutionId);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [actionError, setActionError] = useState<string>();
  const [successMessage, setSuccessMessage] = useState("");

  const updateParam = useCallback((key: string, value: string) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value); else next.delete(key);
      if (["q", "status", "limit"].includes(key)) next.delete("page");
      return next;
    });
  }, [setParams]);

  function open(next: DialogState) { setActionError(undefined); setDialog(next); }
  function fail(error: unknown) { setActionError(getAcademicErrorMessage(error)); }
  function saved(message: string) { setDialog(null); setActionError(undefined); setSuccessMessage(message); }
  function saveYear(values: AcademicYearFormValues) {
    if (dialog?.kind === "edit") {
      mutations.update.mutate({ yearId: dialog.year.id, input: values }, { onSuccess: () => saved("Academic year updated."), onError: fail });
    } else if (dialog?.kind === "create") {
      mutations.create.mutate(values, { onSuccess: () => saved("Draft academic year created."), onError: fail });
    }
  }

  const canCreate = Boolean(user?.permissions.includes("academicYear:create"));
  const canUpdate = Boolean(user?.permissions.includes("academicYear:update"));
  const canDelete = Boolean(user?.permissions.includes("academicYear:delete"));
  const canActivate = Boolean(user?.permissions.includes("academicYear:activate"));
  const confirmation = dialog?.kind === "activate" || dialog?.kind === "close" || dialog?.kind === "delete" ? dialog : null;
  const columns = [
    { key: "name", header: "Academic year", render: (year: AcademicYear) => <div className="min-w-40"><p className="font-semibold text-ink">{year.name}</p><p className="mt-0.5 text-xs text-muted">Added {formatDate(year.createdAt.slice(0, 10))}</p></div> },
    { key: "dates", header: "Date range", render: (year: AcademicYear) => <span className="whitespace-nowrap text-slate-600">{formatDate(year.startDate)} <span className="px-1 text-slate-400">→</span> {formatDate(year.endDate)}</span> },
    { key: "status", header: "Status", render: (year: AcademicYear) => <YearStatusBadge status={year.status} /> },
    { key: "actions", header: "Actions", className: "w-64", render: (year: AcademicYear) => <div className="flex flex-wrap items-center gap-1.5">
      {canUpdate && year.status !== "closed" && <button type="button" onClick={() => open({ kind: "edit", year })} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"><Pencil size={13} />Edit</button>}
      {canActivate && year.status === "draft" && <button type="button" onClick={() => open({ kind: "activate", year })} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-green-800 hover:bg-green-50"><Check size={14} />Activate</button>}
      {canActivate && year.status === "active" && <button type="button" onClick={() => open({ kind: "close", year })} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-amber-800 hover:bg-amber-50"><X size={14} />Close</button>}
      {canDelete && year.status === "draft" && <button type="button" onClick={() => open({ kind: "delete", year })} className="h-8 rounded-md px-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>}
      {year.status === "closed" && <span className="px-2 text-xs text-muted">Read only</span>}
    </div> },
  ];
  const actionPending = mutations.remove.isPending || mutations.activate.isPending || mutations.close.isPending;

  function runConfirmation() {
    if (dialog?.kind === "activate") {
      mutations.activate.mutate(dialog.year.id, { onSuccess: () => saved(`${dialog.year.name} is now active. The previous active year was closed.`), onError: fail });
    } else if (dialog?.kind === "close") {
      mutations.close.mutate(dialog.year.id, { onSuccess: () => saved(`${dialog.year.name} was closed.`), onError: fail });
    } else if (dialog?.kind === "delete") {
      mutations.remove.mutate(dialog.year.id, { onSuccess: () => saved(`Draft year ${dialog.year.name} was deleted.`), onError: fail });
    }
  }

  return <div className="space-y-6">
    <AcademicPageHeader institutionId={institutionId} eyebrow="Academics" title="Academic years" description="Set the calendar for your institution. Activating a draft closes the current active year." action={<div className="flex gap-2">{canUpdate && <Link to={`/institutions/${institutionId}/class-progression`} className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink no-underline">Class progression</Link>}{canCreate && <button type="button" onClick={() => open({ kind: "create" })} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white shadow-sm hover:bg-violet-700"><Plus size={16} />Create academic year</button>}</div>} />
    {successMessage && <div role="status" className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"><span>{successMessage}</span><button type="button" aria-label="Dismiss message" onClick={() => setSuccessMessage("")}><X size={15} /></button></div>}
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm sm:flex-row sm:items-center"><YearSearchInput key={q} value={q} onDebouncedChange={(value) => { if (value !== q) updateParam("q", value); }} /><label className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-slate-600"><span>Status</span><select aria-label="Filter by status" value={status ?? ""} onChange={(event) => updateParam("status", event.target.value)} className="bg-transparent text-sm text-ink outline-none"><option value="">All years</option><option value="draft">Draft</option><option value="active">Active</option><option value="closed">Closed</option></select></label><label className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-slate-600"><span>Rows</span><select aria-label="Rows per page" value={limit} onChange={(event) => updateParam("limit", event.target.value)} className="bg-transparent text-sm text-ink outline-none"><option value={10}>10</option><option value={20}>20</option><option value={50}>50</option><option value={100}>100</option></select></label></div>
    <AcademicDataTable rows={years.data?.data ?? []} columns={columns} loading={years.isLoading} error={years.isError ? listError(years.error) : undefined} onRetry={() => void years.refetch()} emptyTitle={q || status ? "No matching academic years" : "No academic years yet"} emptyDescription={q || status ? "Try changing your search or status filter." : "Create a draft year to begin setting up classes and enrollment."} action={canCreate ? <button type="button" onClick={() => open({ kind: "create" })} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white"><CalendarRange size={15} />Create academic year</button> : undefined} page={page} limit={limit} total={years.data?.meta.total ?? 0} onPageChange={(next) => updateParam("page", String(next))} />

    <AcademicYearFormDialog open={dialog?.kind === "create" || dialog?.kind === "edit"} year={dialog?.kind === "edit" ? dialog.year : undefined} pending={dialog?.kind === "create" ? mutations.create.isPending : mutations.update.isPending} error={actionError} onClose={() => setDialog(null)} onSave={saveYear} />
    {confirmation && <AcademicConfirmDialog open title={confirmation.kind === "activate" ? "Activate academic year?" : confirmation.kind === "close" ? "Close academic year?" : "Delete draft year?"} description={confirmation.kind === "activate" ? "Activating this draft permanently closes the current active year. This cannot be undone." : confirmation.kind === "close" ? "Closing makes this academic year permanently read-only." : "Only an empty draft year can be deleted. If records still use this year, the backend will explain what must be cleared first."} recordName={confirmation.year.name} confirmLabel={confirmation.kind === "activate" ? "Activate year" : confirmation.kind === "close" ? "Close year" : "Delete year"} pending={actionPending} destructive={confirmation.kind !== "activate"} typeToConfirm={confirmation.kind === "close" ? confirmation.year.name : undefined} error={actionError} onCancel={() => { if (!actionPending) setDialog(null); }} onConfirm={runConfirmation} />}
  </div>;
}
