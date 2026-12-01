import { EmptyState } from "@/shared/components/EmptyState";

export function DataTableEmptyOverlay() {
  return (
    <EmptyState
      title="No records found"
      description="Try changing your search or filters."
    />
  );
}
