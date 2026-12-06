import { useMemo, useState } from "react";
import { useParams } from "react-router";
import { Save } from "lucide-react";
import { useAuth } from "@/shared/auth/AuthContext";
import {
  useAttendanceContext,
  useAttendanceSave,
  useRegister,
} from "../hooks/useAttendance";
import type { AttendanceStatus } from "../api/attendance.api";
import { getAcademicErrorMessage } from "@/shared/academic";
const field = "h-10 rounded-lg border border-line bg-white px-3 text-sm";
export function AttendancePage({ teacher = false }: { teacher?: boolean }) {
  const { institutionId = "" } = useParams();
  const { user } = useAuth();
  const context = useAttendanceContext(institutionId);
  const info = context.data;
  const [year, setYear] = useState("");
  const [classId, setClassId] = useState("");
  const selectedYear =
    year ||
    info?.years.find((item) => item.status === "active")?.id ||
    info?.years[0]?.id ||
    "";
  const [dateChoice, setDateChoice] = useState("");
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const date = dateChoice || info?.today || "";
  const targetClass = info?.classes.find((item) => item.id === classId);
  const register = useRegister(
    institutionId,
    classId,
    date,
    selectedYear,
    teacher,
  );
  const save = useAttendanceSave(
    institutionId,
    classId,
    date,
    selectedYear,
    teacher,
  );
  const entries = useMemo(
    () =>
      (register.data?.entries ?? []).map((item) => ({
        ...item,
        status: marks[item.personId] ?? item.status,
      })),
    [register.data, marks],
  );
  if (!info) return <p role="status">Loading attendance…</p>;
  const principal = info.principal;
  const canOpen = teacher
    ? principal
    : Boolean(user?.permissions.includes("attendance:read"));
  if (!canOpen)
    return (
      <p role="alert" className="rounded-xl bg-amber-50 p-4">
        {teacher
          ? "Teacher attendance is managed by the principal."
          : "You don’t have permission to take attendance."}
      </p>
    );
  const editable = Boolean(register.data?.canSave && !save.isPending);
  const selectedYearRecord = info.years.find(
    (item) => item.id === selectedYear,
  );
  const readOnlyMessage =
    !register.data || register.data.canSave
      ? ""
      : selectedYearRecord?.status === "closed"
        ? "This academic year is closed, so attendance cannot be changed."
        : targetClass?.status === "archived"
          ? "This class is archived, so attendance cannot be changed."
          : date > info.today
            ? "Future attendance cannot be recorded. Choose today or an earlier date."
            : !principal && register.data.register
              ? "Attendance was already submitted for this class today. Ask the principal to correct it."
              : !principal && date !== info.today
                ? "Teachers can submit attendance only for today. Ask the principal to backfill another date."
                : "Attendance is read only for this date.";
  const visibleEntries = entries;
  async function submit() {
    if (
      !register.data?.register &&
      visibleEntries.some((item) => !item.status)
    ) {
      setMessage("Mark every person before saving.");
      return;
    }
    if (register.data?.register && !reason.trim()) {
      setMessage("Enter a reason for this correction.");
      return;
    }
    try {
      await save.mutateAsync({
        revision: register.data?.register?.revision ?? 0,
        entries: visibleEntries.map((item) => ({
          personId: item.personId,
          status: item.status ?? "absent",
        })),
        reason: reason || undefined,
      });
      setMarks({});
      setReason("");
      setMessage("Attendance saved.");
    } catch (error) {
      setMessage(getAcademicErrorMessage(error));
    }
  }
  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-muted">
          Daily register · {info.timezone}
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-ink">
          {teacher ? "Teacher attendance" : "Student attendance"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          Approved leave is recorded separately and excluded from the attendance
          percentage.
        </p>
      </header>
      <section className="flex flex-wrap gap-3 rounded-2xl border border-line bg-white p-4">
        {!teacher && (
          <label className="grid gap-1 text-xs font-semibold">
            Class
            <select
              className={field}
              value={classId}
              onChange={(event) => {
                setClassId(event.target.value);
                setMarks({});
              }}
            >
              <option value="">Choose class</option>
              {info.classes
                .filter((item) => item.academicYearId === selectedYear)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} {item.section} · {item.status} · term{" "}
                    {item.term}
                  </option>
                ))}
            </select>
          </label>
        )}
        <label className="grid gap-1 text-xs font-semibold">
          Academic year
          <select
            className={field}
            value={selectedYear}
            onChange={(event) => {
              setYear(event.target.value);
              setClassId("");
              setMarks({});
            }}
          >
            <option value="">Choose year</option>
            {info.years.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} · {item.status}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-xs font-semibold">
          Date
          <input
            type="date"
            className={field}
            value={date}
            max={info.today}
            onChange={(event) => {
              setDateChoice(event.target.value);
              setMarks({});
            }}
          />
        </label>
        {targetClass && (
          <p className="self-end text-xs text-muted">
            {targetClass.name} {targetClass.section} · term {targetClass.term}
          </p>
        )}
      </section>
      {teacher && (
        <p className="text-xs text-muted">
          Teachers may submit today once. The principal can backfill or correct
          saved attendance.
        </p>
      )}
      {!teacher &&
        !principal &&
        !info.classes.some((item) => item.academicYearId === selectedYear) && (
          <p
            role="status"
            className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
          >
            No active class is assigned to you as class teacher. Ask the
            principal to assign you as the class teacher.
          </p>
        )}
      {!teacher && !classId ? (
        <p className="rounded-xl border border-line bg-white p-5 text-sm text-muted">
          Choose a class to open its register.
        </p>
      ) : register.isLoading ? (
        <p className="rounded-xl bg-white p-5">Loading roster…</p>
      ) : register.error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4">
          {getAcademicErrorMessage(register.error)}
        </p>
      ) : (
        <section className="rounded-2xl border border-line bg-white p-4 shadow-sm">
          {readOnlyMessage && (
            <p
              role="status"
              className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
            >
              {readOnlyMessage}
            </p>
          )}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-ink">
                {teacher
                  ? "Institution teacher roster"
                  : register.data?.className}
              </h2>
              <p className="text-xs text-muted">
                {register.data?.register ? (
                  <>
                    Taken by {register.data.register.takenBy.name} ·{" "}
                    {new Date(register.data.register.takenAt).toLocaleString()}{" "}
                    · Last changed by{" "}
                    {register.data.register.updatedBy?.name ??
                      register.data.register.takenBy.name}
                  </>
                ) : (
                  `${entries.length} people · mark everyone to submit`
                )}
              </p>
            </div>
            {!register.data?.register && (
              <button
                onClick={() =>
                  setMarks(
                    Object.fromEntries(
                      entries
                        .filter((item) => !item.approvedLeave)
                        .map((item) => [item.personId, "present" as const]),
                    ),
                  )
                }
                disabled={!editable}
                className="rounded-lg border border-line px-3 py-2 text-xs font-semibold"
              >
                Mark remaining present
              </button>
            )}
          </div>
          {register.data?.excludedAlreadyRecorded ? (
            <p className="mb-3 text-xs text-amber-800">
              {register.data.excludedAlreadyRecorded} already recorded by
              another class register today.
            </p>
          ) : null}
          {register.data?.unknownDepartures ? (
            <p className="mb-3 text-xs text-amber-800">
              {register.data.unknownDepartures} former teachers have no
              departure date and were omitted from this roster.
            </p>
          ) : null}
          <div className="divide-y divide-line">
            {visibleEntries.map((item) => (
              <div
                key={item.personId}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <div className="min-w-48 flex-1">
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-xs text-muted">
                    {item.identifier}
                    {item.pendingLeave ? " · leave pending" : ""}
                    {item.approvedLeave ? " · approved leave" : ""}
                    {item.takenBy?.name
                      ? ` · originally marked by ${item.takenBy.name}`
                      : ""}
                  </p>
                </div>
                <div className="flex gap-1">
                  {(["present", "absent", "leave_applied"] as const).map(
                    (status) => (
                      <button
                        key={status}
                        disabled={
                          !editable ||
                          (status === "leave_applied" && !item.approvedLeave)
                        }
                        onClick={() =>
                          setMarks((current) => ({
                            ...current,
                            [item.personId]: status,
                          }))
                        }
                        className={`rounded-md px-2.5 py-2 text-xs font-semibold ${item.status === status ? "bg-brand text-white" : "border border-line text-ink"}`}
                      >
                        {status === "leave_applied"
                          ? "Leave applied"
                          : status[0]!.toUpperCase() + status.slice(1)}
                      </button>
                    ),
                  )}
                </div>
              </div>
            ))}
            {!entries.length && (
              <p className="py-8 text-center text-sm text-muted">
                No roster for this date.
              </p>
            )}
          </div>
          {register.data?.canCorrect && register.data?.register && (
            <label className="mt-4 block text-xs font-semibold">
              Correction reason
              <input
                className={`${field} mt-2 w-full`}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain the change"
              />
            </label>
          )}
          {message && (
            <p role="status" className="mt-3 text-sm text-brand">
              {message}
            </p>
          )}
          {editable && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => void submit()}
                disabled={save.isPending || !entries.length}
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                <Save size={15} />
                {save.isPending
                  ? "Saving…"
                  : register.data?.register
                    ? "Save correction"
                    : "Submit attendance"}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
