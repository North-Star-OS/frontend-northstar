
export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex min-h-[220px] items-center justify-center p-6">
      <div role="alert" className="flex w-full max-w-2xl flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
        <p>{message}</p>
        {onRetry && <button type="button" onClick={onRetry} className="shrink-0 font-semibold underline underline-offset-2">Try again</button>}
      </div>
    </div>
  );
}
