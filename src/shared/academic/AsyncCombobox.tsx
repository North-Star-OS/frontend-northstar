import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react";
import { Check, ChevronDown, Search } from "lucide-react";

export type ComboOption = { id: string; label: string; description?: string };

export function AsyncCombobox({ label, value, options, loading, onSearch, onChange, placeholder = "Search…", emptyMessage = "No matching options." }: {
  label: string;
  value: ComboOption | null;
  options: ComboOption[];
  loading?: boolean;
  onSearch: (value: string) => void;
  onChange: (value: ComboOption | null) => void;
  placeholder?: string;
  emptyMessage?: string;
}) {
  return <div className="w-full">
    <Combobox value={value} onChange={onChange} onClose={() => onSearch("")}>
      <div className="relative">
        <Search size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <ComboboxInput aria-label={label} displayValue={(option: ComboOption | null) => option?.label ?? ""} onChange={(event) => onSearch(event.target.value)} placeholder={placeholder} className="h-11 w-full rounded-lg border border-line bg-white pl-9 pr-10 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15" />
        <ComboboxButton aria-label={`Show ${label.toLowerCase()} options`} className="absolute inset-y-0 right-0 grid w-10 place-items-center text-slate-500"><ChevronDown size={16} /></ComboboxButton>
        <ComboboxOptions className="absolute z-50 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-line bg-white p-1 shadow-lg focus:outline-none">
          {loading && <li role="status" className="px-3 py-2 text-xs text-muted">Searching…</li>}
          {!loading && options.length === 0 && <li className="px-3 py-2 text-xs text-muted">{emptyMessage}</li>}
          {!loading && options.map((option) => <ComboboxOption key={option.id} value={option} className={({ active }) => `flex cursor-pointer items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${active ? "bg-violet-50 text-violet-950" : "text-slate-700"}`}>
            {({ selected }) => <><Check size={15} aria-hidden="true" className={`mt-0.5 shrink-0 ${selected ? "text-brand" : "text-transparent"}`} /><span className="min-w-0"><span className="block truncate font-medium">{option.label}</span>{option.description && <span className="mt-0.5 block truncate text-xs text-muted">{option.description}</span>}</span></>}
          </ComboboxOption>)}
        </ComboboxOptions>
      </div>
    </Combobox>
  </div>;
}
