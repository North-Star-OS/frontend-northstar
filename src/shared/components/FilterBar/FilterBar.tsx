import { useMemo } from "react";
import { InputAdornment, MenuItem, Stack, TextField } from "@mui/material";
import SearchRounded from "@mui/icons-material/SearchRounded";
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
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={1.25}
      useFlexGap
      aria-label="List filters"
      sx={{ flexWrap: "wrap" }}
    >
      <TextField
        size="small"
        label={searchLabel}
        value={query}
        placeholder={searchPlaceholder}
        onChange={(event) => updateParam("q", event.target.value)}
        sx={{ minWidth: { xs: "100%", sm: 260 } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchRounded fontSize="small" />
              </InputAdornment>
            ),
          },
          htmlInput: { "aria-label": searchLabel },
        }}
      />
      {stableFilters.map((filter) => (
        <TextField
          key={filter.key}
          select
          size="small"
          label={filter.label}
          value={params.get(filter.key) ?? ""}
          onChange={(event) => updateParam(filter.key, event.target.value)}
          sx={{ minWidth: 150 }}
        >
          <MenuItem value="">All {filter.label.toLowerCase()}</MenuItem>
          {filter.options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      ))}
    </Stack>
  );
}
