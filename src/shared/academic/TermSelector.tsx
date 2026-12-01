import { CalendarDays } from "lucide-react";
import { useState } from "react";

export function TermSelector({ term, onChange }: { term: number; onChange: (term: number) => void }) {
  const [draft, setDraft] = useState({ committed: term, value: String(term) });
  const value = draft.committed === term ? draft.value : String(term);

  return (
    <label className="flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3 focus-within:ring-2 focus-within:ring-brand/30">
      <CalendarDays size={14} aria-hidden="true" className="text-muted" />
      <span className="text-[10px] font-medium text-muted">Term</span>
      <input
        aria-label="Academic term"
        type="number"
        inputMode="numeric"
        min={1}
        step={1}
        value={value}
        onChange={(event) => {
          setDraft({ committed: term, value: event.target.value });
        }}
        onBlur={() => {
          const nextTerm = Number(value);
          if (Number.isInteger(nextTerm) && nextTerm >= 1) onChange(nextTerm);
          else setDraft({ committed: term, value: String(term) });
        }}
        className="w-12 bg-transparent text-[11px] font-semibold text-ink outline-none"
      />
    </label>
  );
}
