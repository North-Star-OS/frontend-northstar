import { useEffect, useState } from "react";
import { Search } from "lucide-react";

export function YearSearchInput({ value, onDebouncedChange }: { value: string; onDebouncedChange: (value: string) => void }) {
  const [draft, setDraft] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => onDebouncedChange(draft.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [draft, onDebouncedChange]);
  return <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-line bg-white px-3 text-muted focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15 sm:max-w-sm"><Search size={15} /><span className="sr-only">Search academic years</span><input type="search" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Search academic years…" className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-slate-400" /></label>;
}
