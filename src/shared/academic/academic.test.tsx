import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import type { AcademicYear } from "./types";
import { ReadOnlyBanner } from "./ReadOnlyBanner";
import { TermSelector } from "./TermSelector";
import { YearSelector } from "./YearSelector";
import { YearStatusBadge } from "./YearStatusBadge";
import { useSelectedTerm } from "./useSelectedTerm";
import { useSelectedYear } from "./useSelectedYear";

const years: AcademicYear[] = [
  { id: "closed", institutionId: "school-1", name: "2023–24", startDate: "2023-04-01", endDate: "2024-03-31", status: "closed", version: 1, createdAt: "", updatedAt: "" },
  { id: "draft", institutionId: "school-1", name: "2025–26 draft", startDate: "2025-04-01", endDate: "2026-03-31", status: "draft", version: 1, createdAt: "", updatedAt: "" },
  { id: "active", institutionId: "school-1", name: "2024–25", startDate: "2024-04-01", endDate: "2025-03-31", status: "active", version: 1, createdAt: "", updatedAt: "" },
];

function YearHarness() {
  const { year, selectYear, isReadOnly } = useSelectedYear(years);
  const location = useLocation();
  return <><YearSelector institutionId="school-1" years={years} selectedId={year?.id} loading={false} error={false} onChange={selectYear} onRetry={() => undefined} />{year && <YearStatusBadge status={year.status} />}{isReadOnly && year && <ReadOnlyBanner yearName={year.name} />}<output aria-label="Current URL">{location.search}</output></>;
}

function TermHarness() {
  const { term, selectTerm } = useSelectedTerm("college");
  const location = useLocation();
  return <><TermSelector term={term} onChange={selectTerm} /><output aria-label="Current URL">{location.search}</output></>;
}

function SchoolTermHarness() {
  const { term } = useSelectedTerm("school");
  return <output aria-label="Selected term">{term}</output>;
}

describe("academic context primitives", () => {
  it("defaults to the newest active year and keeps year selection in the URL", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/institutions/school-1/classes?term=2&page=4"]}><Routes><Route path="*" element={<YearHarness />} /></Routes></MemoryRouter>);

    expect(screen.getByRole("combobox", { name: "Academic year" })).toHaveValue("active");
    await user.selectOptions(screen.getByRole("combobox", { name: "Academic year" }), "draft");

    expect(screen.getByLabelText("Current URL")).toHaveTextContent("year=draft");
    expect(screen.getByLabelText("Current URL")).toHaveTextContent("term=2");
    expect(screen.getByLabelText("Current URL")).not.toHaveTextContent("page=4");
  });

  it("marks a selected closed year as read-only with a text explanation", () => {
    render(<MemoryRouter initialEntries={["/institutions/school-1/classes?year=closed"]}><Routes><Route path="*" element={<YearHarness />} /></Routes></MemoryRouter>);
    expect(screen.getByText("closed")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "2023–24 read-only notice" })).toHaveTextContent("2023–24 is read-only.");
    expect(screen.getByRole("status", { name: "2023–24 read-only notice" })).toHaveTextContent("Classes, subject assignments, enrollments, roll numbers and results");
  });

  it("stores college terms in the URL without dropping the selected year", () => {
    render(<MemoryRouter initialEntries={["/institutions/college-1/classes?year=y-25"]}><Routes><Route path="*" element={<TermHarness />} /></Routes></MemoryRouter>);
    const termInput = screen.getByRole("spinbutton", { name: "Academic term" });
    fireEvent.change(termInput, { target: { value: "3" } });
    fireEvent.blur(termInput);
    expect(screen.getByLabelText("Current URL")).toHaveTextContent("year=y-25");
    expect(screen.getByLabelText("Current URL")).toHaveTextContent("term=3");
  });

  it("forces school contexts to use term zero", () => {
    render(<MemoryRouter initialEntries={["/institutions/school-1/classes?term=8"]}><Routes><Route path="*" element={<SchoolTermHarness />} /></Routes></MemoryRouter>);
    expect(screen.getByLabelText("Selected term")).toHaveTextContent("0");
  });

  it("shows a create-year action when the authorised year list is empty", () => {
    render(<MemoryRouter><YearSelector institutionId="school-1" years={[]} loading={false} error={false} onChange={() => undefined} onRetry={() => undefined} /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Create academic year" })).toHaveAttribute("href", "/institutions/school-1/academic-years");
  });
});
