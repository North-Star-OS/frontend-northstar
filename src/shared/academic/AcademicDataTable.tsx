import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type AcademicColumn<Row> = { key: string; header: string; render: (row: Row) => ReactNode; className?: string };

export function AcademicDataTable<Row extends { id: string }>({ rows, columns, loading, error, onRetry, emptyTitle, emptyDescription, action, page, limit, total, onPageChange }: {
  rows: Row[];
  columns: AcademicColumn<Row>[];
  loading: boolean;
  error?: string;
  onRetry?: () => void;
  emptyTitle: string;
  emptyDescription: string;
  action?: ReactNode;
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / limit));
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
      {error ? <div role="alert" className="flex flex-col items-start gap-3 p-8 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"><p>{error}</p>{onRetry && <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">Try again</button>}</div> : loading ? <div role="status" aria-label="Loading records" className="space-y-3 p-5">{[0, 1, 2, 3].map((row) => <div key={row} className="h-11 animate-pulse rounded-lg bg-slate-100" />)}</div> : rows.length === 0 ? <div className="flex min-h-64 flex-col items-center justify-center px-6 py-10 text-center"><span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand"><span className="text-lg">✦</span></span><h2 className="mt-4 text-base font-bold text-ink">{emptyTitle}</h2><p className="mt-1 max-w-sm text-sm leading-6 text-muted">{emptyDescription}</p>{action && <div className="mt-4">{action}</div>}</div> : <>
        <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead className="bg-slate-50"><tr>{columns.map((column) => <th key={column.key} scope="col" className={`px-4 py-3 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500 ${column.className ?? ""}`}>{column.header}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map((row) => <tr key={row.id} className="transition-colors hover:bg-slate-50/70">{columns.map((column) => <td key={column.key} className={`px-4 py-3.5 align-middle text-sm text-slate-700 ${column.className ?? ""}`}>{column.render(row)}</td>)}</tr>)}</tbody></table></div>
        <footer className="flex flex-col gap-3 border-t border-line px-4 py-3 text-xs text-muted sm:flex-row sm:items-center sm:justify-between"><span>Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total}</span><nav aria-label="Pagination" className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)} className="grid size-8 place-items-center rounded-lg border border-line disabled:opacity-40"><ChevronLeft size={15} /></button><span>Page {page} of {pages}</span><button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => onPageChange(page + 1)} className="grid size-8 place-items-center rounded-lg border border-line disabled:opacity-40"><ChevronRight size={15} /></button></nav></footer>
      </>}
    </section>
  );
}
