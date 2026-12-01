import { useMemo } from "react";
import { useSearchParams } from "react-router";
import type { AcademicYear } from "./types";

function newest(years: AcademicYear[], status: AcademicYear["status"]) {
  return years
    .filter((year) => year.status === status)
    .sort((left, right) => right.startDate.localeCompare(left.startDate))[0];
}

export function useSelectedYear(years: AcademicYear[]) {
  const [params, setParams] = useSearchParams();
  const year = useMemo(() => {
    const requested = params.get("year");
    return (
      years.find((item) => item.id === requested) ??
      newest(years, "active") ??
      newest(years, "draft") ??
      newest(years, "closed")
    );
  }, [params, years]);

  function selectYear(id: string) {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (id) next.set("year", id);
      else next.delete("year");
      next.delete("page");
      return next;
    });
  }

  return { year, selectYear, isReadOnly: year?.status === "closed" };
}
