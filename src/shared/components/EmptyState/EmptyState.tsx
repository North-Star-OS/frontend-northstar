import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon = <Inbox size={28} aria-hidden="true" />,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}) {
  return (
    <div className="flex min-h-[230px] flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="grid place-items-center text-muted">{icon}</div>
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="max-w-[360px] text-sm leading-5 text-muted">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="mt-1 h-9 rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:bg-slate-50"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
