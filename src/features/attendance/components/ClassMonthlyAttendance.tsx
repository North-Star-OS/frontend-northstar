import { useState } from "react";
import { getAcademicErrorMessage } from "@/shared/academic";
import { useAttendanceSummary } from "../hooks/useAttendance";

export function ClassMonthlyAttendance({
  institutionId,
  classId,
  yearId,
  yearStart,
  yearEnd,
  today,
}: {
  institutionId: string;
  classId: string;
  yearId: string;
  yearStart: string;
  yearEnd: string;
  today: string;
}) {
  const latestDate =
    today < yearStart ? yearStart : today > yearEnd ? yearEnd : today;
  const [monthChoice, setMonthChoice] = useState("");
  const month =
    monthChoice ||
    (latestDate < yearStart ? yearStart : latestDate).slice(0, 7);
  const monthStart = `${month}-01`;
  const monthEnd = new Date(
    Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0),
  )
    .toISOString()
    .slice(0, 10);
  const from = monthStart < yearStart ? yearStart : monthStart;
  const to = monthEnd > latestDate ? latestDate : monthEnd;
  const summary = useAttendanceSummary(
    institutionId,
    yearId,
    from,
    to,
    classId,
  );
  const students = [...(summary.data?.students.people ?? [])].sort(
    (left, right) =>
      right.present - left.present ||
      (right.percentage ?? -1) - (left.percentage ?? -1) ||
      left.name.localeCompare(right.name),
  );

  return (
    <section className="rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-semibold">Most present this month</h2>
          <p className="mt-1 text-xs text-muted">
            Monthly attendance for this class.
          </p>
        </div>
        <label className="grid gap-1 text-xs font-semibold">
          Month
          <input
            type="month"
            className="h-9 rounded-lg border border-line bg-white px-3 text-xs"
            min={yearStart.slice(0, 7)}
            max={latestDate.slice(0, 7)}
            value={month}
            onChange={(event) => setMonthChoice(event.target.value)}
          />
        </label>
      </div>
      {summary.error ? (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {getAcademicErrorMessage(summary.error)}
        </p>
      ) : summary.isLoading ? (
        <p role="status" className="mt-3 text-sm text-muted">
          Loading monthly attendance…
        </p>
      ) : students.length ? (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th className="py-2">Rank</th>
                <th>Student</th>
                <th>Present</th>
                <th>Absent</th>
                <th>Leave</th>
                <th>Attendance rate</th>
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 10).map((student, index) => (
                <tr key={student.personId} className="border-t border-line">
                  <td className="py-2">{index + 1}</td>
                  <td className="font-medium">{student.name}</td>
                  <td>{student.present}</td>
                  <td>{student.absent}</td>
                  <td>{student.leave_applied}</td>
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
          No attendance has been recorded for this month.
        </p>
      )}
    </section>
  );
}
