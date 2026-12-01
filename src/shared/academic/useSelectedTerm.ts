import { useSearchParams } from "react-router";

export function useSelectedTerm(institutionType: "school" | "college") {
  const [params, setParams] = useSearchParams();
  const rawTerm = Number(params.get("term"));
  const term = institutionType === "school"
    ? 0
    : Number.isInteger(rawTerm) && rawTerm > 0 ? rawTerm : 1;

  function selectTerm(value: number) {
    if (institutionType !== "college" || !Number.isInteger(value) || value < 1) return;
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set("term", String(value));
      return next;
    });
  }

  return { term, selectTerm };
}
