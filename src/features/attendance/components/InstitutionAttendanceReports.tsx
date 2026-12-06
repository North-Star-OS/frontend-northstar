import { useState } from "react";
import { Link } from "react-router";
import { getAcademicErrorMessage } from "@/shared/academic";
import {
  useAttendanceContext,
  useAttendanceSummary,
} from "../hooks/useAttendance";
import { AttendanceChart } from "./AttendanceChart";

const dateField = "h-9 rounded-lg border border-line bg-white px-3 text-xs";

export function InstitutionAttendanceReports({
  institutionId,
}: {
  institutionId: string;
}) {
  const context = useAttendanceContext(institutionId);
  const info = context.data;
  const [yearChoice, setYearChoice] = useState("");
  const [termChoice, setTermChoice] = useState("");
  const [fromChoice, setFromChoice] = useState("");
  const [toChoice, setToChoice] = useState("");
  const yearId =
    yearChoice ||
    info?.years.find((year) => year.status === "active")?.id ||
    info?.years[0]?.id ||
    "";
  const year = info?.years.find((item) => item.id === yearId);
  const defaults = (() => {
    if (!year || !info?.today) return { from: "", to: "" };
    const monthStart = `${info.today.slice(0, 7)}-01`;
    return {
      from: monthStart < year.startDate ? year.startDate : monthStart,
      to:
        info.today < year.startDate
          ? year.startDate
          : info.today > year.endDate
            ? year.endDate
            : info.today,
    };
  })();
  const from = fromChoice || defaults.from;
  const to = toChoice || defaults.to;
  const term = termChoice === "" ? undefined : Number(termChoice);
  const terms = [
    ...new Set(
      info?.classes
        .filter((item) => item.academicYearId === yearId)
        .map((item) => item.term) ?? [],
    ),
  ].sort((a, b) => a - b);
  const summary = useAttendanceSummary(
    institutionId,
    yearId,
    from,
    to,
    undefined,
    term,
  );

  if (context.isLoading)
    return (
      <section className="rounded-2xl border border-line bg-white p-5 text-sm text-muted">
        Loading attendance reports…
      </section>
    );
  if (context.error || !info?.principal) return null;

  const students = summary.data?.students;
  const teachers = summary.data?.teachers;
  const mostPresentStudents = [...(students?.people ?? [])]
    .sort(
      (left, right) =>
        right.present - left.present ||
        (right.percentage ?? -1) - (left.percentage ?? -1) ||
        left.name.localeCompare(right.name),
    )
    .slice(0, 5);
  return (
    <section className="space-y-4" aria-labelledby="attendance-reports-title">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            Live attendance data
          </p>
          <h2
            id="attendance-reports-title"
            className="mt-1 font-display text-xl font-bold text-ink"
          >
            Attendance reports
          </h2>
          <p className="mt-1 text-sm text-muted">
            Counts use recorded registers only. Approved leave is excluded from
            the rate.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="attendance-year">
            Academic year
          </label>
          <select
            id="attendance-year"
            className={dateField}
            value={yearId}
            onChange={(event) => {
              setYearChoice(event.target.value);
              setFromChoice("");
              setToChoice("");
            }}
          >
            {info.years.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="attendance-term">
            Class term
          </label>
          <select
            id="attendance-term"
            className={dateField}
            value={termChoice}
            onChange={(event) => setTermChoice(event.target.value)}
          >
            <option value="">All terms</option>
            {terms.map((item) => (
              <option key={item} value={item}>
                Term {item}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="attendance-from">
            From date
          </label>
          <input
            id="attendance-from"
            type="date"
            className={dateField}
            value={from}
            min={year?.startDate}
            max={to || info.today}
            onChange={(event) => setFromChoice(event.target.value)}
          />
          <label className="sr-only" htmlFor="attendance-to">
            To date
          </label>
          <input
            id="attendance-to"
            type="date"
            className={dateField}
            value={to}
            min={from || year?.startDate}
            max={year?.endDate}
            onChange={(event) => setToChoice(event.target.value)}
          />
        </div>
      </header>
      {summary.error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
        >
          {getAcademicErrorMessage(summary.error)}
        </p>
      )}
      {summary.isLoading && (
        <p role="status" className="rounded-xl bg-white p-4 text-sm text-muted">
          Loading selected period…
        </p>
      )}
      {students && (
        <>
          <div className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-5">
              <h3 className="font-semibold">Student attendance totals</h3>
              <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                {[
                  ["Present", students.totals.present],
                  ["Absent", students.totals.absent],
                  ["Leave applied", students.totals.leave_applied],
                  [
                    "Attendance rate",
                    students.totals.percentage === null
                      ? "N/A"
                      : `${students.totals.percentage}%`,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={String(label)}
                    className="rounded-xl bg-slate-50 p-3"
                  >
                    <p className="text-xs text-muted">{label}</p>
                    <p className="mt-1 font-display text-xl font-bold text-ink">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5">
              <h3 className="font-semibold">Student attendance trend</h3>
              <AttendanceChart
                title="Student attendance trend"
                daily={students.daily}
              />
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold">
              Students with the most days present
            </h3>
            <p className="mt-1 text-xs text-muted">
              Ranked for {from} through {to}; approved leave does not count as
              present.
            </p>
            {mostPresentStudents.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs text-muted">
                      <th className="py-2">Rank</th>
                      <th>Student</th>
                      <th>Days present</th>
                      <th>Attendance rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mostPresentStudents.map((student, index) => (
                      <tr
                        key={student.personId}
                        className="border-t border-line"
                      >
                        <td className="py-2">{index + 1}</td>
                        <td className="font-medium">{student.name}</td>
                        <td>{student.present}</td>
                        <td>
                          {student.percentage === null
                            ? "N/A"
                            : `${student.percentage}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No student attendance has been recorded for this period.
              </p>
            )}
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold">Class comparison</h3>
            {students.classes.length ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="text-xs text-muted">
                      <th className="py-2">Class</th>
                      <th>Present</th>
                      <th>Absent</th>
                      <th>Leave</th>
                      <th>Rate</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.classes.map((item) => (
                      <tr key={item.classId} className="border-t border-line">
                        <td className="py-2 font-medium">{item.name}</td>
                        <td>{item.present}</td>
                        <td>{item.absent}</td>
                        <td>{item.leave_applied}</td>
                        <td>
                          {item.percentage === null
                            ? "N/A"
                            : `${item.percentage}%`}
                        </td>
                        <td>
                          <Link
                            className="font-semibold text-brand no-underline"
                            to={`/institutions/${institutionId}/classes/${item.classId}?tab=attendance`}
                          >
                            Open class
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted">
                No student registers were recorded for this period.
              </p>
            )}
          </div>
        </>
      )}
      {teachers && (
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold">Teacher attendance totals</h3>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              {[
                ["Present", teachers.totals.present],
                ["Absent", teachers.totals.absent],
                ["Leave applied", teachers.totals.leave_applied],
                [
                  "Attendance rate",
                  teachers.totals.percentage === null
                    ? "N/A"
                    : `${teachers.totals.percentage}%`,
                ],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="mt-1 font-display text-xl font-bold text-ink">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <h3 className="font-semibold">Teacher attendance trend</h3>
            <AttendanceChart
              title="Teacher attendance trend"
              daily={teachers.daily}
            />
          </div>
          <Link
            to={`/institutions/${institutionId}/teacher-attendance`}
            className="text-sm font-semibold text-brand no-underline"
          >
            Open teacher register →
          </Link>
        </div>
      )}
    </section>
  );
}
