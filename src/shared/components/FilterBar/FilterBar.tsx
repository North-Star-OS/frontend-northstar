import { useMemo } from "react";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router";

export type FilterDefinition = {
  key: string;
  label: string;
  options: { label: string; value: string }[];
};

export function FilterBar({
  filters = [],
  searchLabel = "Search",
  searchPlaceholder = "Search by name or code",
}: {
  filters?: FilterDefinition[];
  searchLabel?: string;
  searchPlaceholder?: string;
}) {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const stableFilters = useMemo(() => filters, [filters]);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    setParams(next);
  }

  return (
    <div aria-label="List filters" className="flex flex-col flex-wrap gap-3 sm:flex-row">
      <label className="relative min-w-0 sm:min-w-[260px] sm:flex-1">
        <span className="sr-only">{searchLabel}</span>
        <Search aria-hidden="true" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="search"
          aria-label={searchLabel}
          value={query}
          placeholder={searchPlaceholder}
          onChange={(event) => updateParam("q", event.target.value)}
          className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15"
        />
      </label>
      {stableFilters.map((filter) => (
        <label key={filter.key} className="flex min-w-[150px] flex-col gap-1 text-xs font-medium text-muted">
          <span>{filter.label}</span>
          <select
            aria-label={filter.label}
            value={params.get(filter.key) ?? ""}
            onChange={(event) => updateParam(filter.key, event.target.value)}
            className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm font-normal text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
          >
            <option value="">All {filter.label.toLowerCase()}</option>
          {filter.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          </select>
        </label>
      ))}
    </div>
  );
}
