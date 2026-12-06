import { useState } from "react";
import { useParams } from "react-router";
import {
  useAttendanceContext,
  useLeaveMutations,
  useLeaveRequests,
  useRegister,
} from "../hooks/useAttendance";
import { getAcademicErrorMessage } from "@/shared/academic";

const field = "h-10 rounded-lg border border-line bg-white px-3 text-sm";
type LeaveKind = "student" | "teacher";

export function LeaveRequestsPage() {
  const { institutionId = "" } = useParams();
  const context = useAttendanceContext(institutionId);
  const info = context.data;
  const yearId =
    info?.years.find((item) => item.status === "active")?.id ||
    info?.years[0]?.id ||
    "";
  const [personId, setPersonId] = useState("");
  const [classId, setClassId] = useState("");
  const [kind, setKind] = useState<LeaveKind>("student");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const effectiveStart = startDate || info?.today || "";
  const effectiveEnd = endDate || effectiveStart;
  const roster = useRegister(institutionId, classId, effectiveStart, yearId);
  const requests = useLeaveRequests(institutionId, yearId, status);
  const mutations = useLeaveMutations(institutionId);
  const rows = requests.data?.data ?? [];
  const principal = Boolean(info?.principal);

  async function create() {
    setError("");
    setMessage("");
    try {
      const requestedPerson =
        kind === "teacher" && !principal ? info?.ownTeacherId || "" : personId;
      await mutations.create.mutateAsync({
        academicYearId: yearId,
        kind,
        personId: requestedPerson,
        ...(kind === "student" ? { classId } : {}),
        startDate: effectiveStart,
        endDate: effectiveEnd,
        reason,
      });
      setReason("");
      setPersonId("");
      setMessage("Leave request submitted for review.");
    } catch (cause) {
      setError(getAcademicErrorMessage(cause));
    }
  }
  async function decide(
    requestId: string,
    action: "approve" | "reject" | "cancel",
  ) {
    const note =
      action === "reject"
        ? window.prompt("Reason for rejection")?.trim() || ""
        : "";
    if (action === "reject" && !note) return;
    const confirmed =
      action !== "approve" ||
      window.confirm(
        "Approving this request will replace existing attendance marks in the requested date range with Leave applied. Continue?",
      );
    if (!confirmed) return;
    setError("");
    setMessage("");
    try {
      await mutations.decide.mutateAsync({ requestId, action, note });
      setMessage(
        action === "approve"
          ? "Leave approved and covered attendance updated."
          : `Request ${action === "cancel" ? "cancelled" : "rejected"}.`,
      );
    } catch (cause) {
      setError(getAcademicErrorMessage(cause));
    }
  }

  if (!info) return <p role="status">Loading leave requests…</p>;
  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs font-bold uppercase tracking-wider text-muted">
          Staff entered · principal reviewed
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-ink">
          Leave requests
        </h1>
        <p className="mt-1 text-sm text-muted">
          Requests cover full days. Approval updates existing marks and
          pre-fills future registers.
        </p>
      </header>
      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-semibold">New leave request</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <select
            aria-label="Leave type"
            className={field}
            value={kind}
            onChange={(event) => {
              setKind(event.target.value as LeaveKind);
              setPersonId("");
            }}
          >
            <option value="student">Student</option>
            <option value="teacher">
              {principal ? "Teacher" : "My teacher leave"}
            </option>
          </select>
          {kind === "student" && (
            <select
              aria-label="Student class"
              className={field}
              value={classId}
              onChange={(event) => {
                setClassId(event.target.value);
                setPersonId("");
              }}
            >
              <option value="">Choose class</option>
              {info.classes
                .filter(
                  (item) =>
                    item.academicYearId === yearId && item.status === "active",
                )
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} {item.section}
                  </option>
                ))}
            </select>
          )}
          {(kind === "student" || principal) && (
            <select
              aria-label="Person"
              className={field}
              value={personId}
              onChange={(event) => setPersonId(event.target.value)}
            >
              <option value="">Choose {kind}</option>
              {kind === "teacher"
                ? info.teachers
                    .filter((item) => item.status === "active")
                    .map((person) => (
                      <option key={person.personId} value={person.personId}>
                        {person.name}
                      </option>
                    ))
                : (roster.data?.entries ?? []).map((person) => (
                    <option key={person.personId} value={person.personId}>
                      {person.name}
                      {person.identifier ? ` · ${person.identifier}` : ""}
                    </option>
                  ))}
            </select>
          )}
          <label className="grid gap-1 text-xs font-semibold">
            From
            <input
              aria-label="Leave start date"
              type="date"
              className={field}
              min={info.years.find((item) => item.id === yearId)?.startDate}
              max={info.years.find((item) => item.id === yearId)?.endDate}
              value={effectiveStart}
              onChange={(event) => {
                setStartDate(event.target.value);
                if (!endDate || endDate < event.target.value)
                  setEndDate(event.target.value);
              }}
            />
          </label>
          <label className="grid gap-1 text-xs font-semibold">
            Through
            <input
              aria-label="Leave end date"
              type="date"
              className={field}
              min={effectiveStart}
              max={info.years.find((item) => item.id === yearId)?.endDate}
              value={effectiveEnd}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
          <input
            aria-label="Leave reason"
            className={field}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Reason for leave"
          />
        </div>
        {kind === "student" && classId && roster.isLoading && (
          <p className="mt-2 text-xs text-muted">
            Loading enrolled students for the start date…
          </p>
        )}
        {kind === "student" && classId && roster.error && (
          <p role="alert" className="mt-2 text-xs text-red-700">
            {getAcademicErrorMessage(roster.error)}
          </p>
        )}
        <button
          onClick={() => void create()}
          disabled={
            !yearId ||
            !reason.trim() ||
            (kind === "student" && (!classId || !personId)) ||
            (kind === "teacher" && principal && !personId) ||
            mutations.create.isPending
          }
          className="mt-3 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {mutations.create.isPending ? "Submitting…" : "Submit request"}
        </button>
      </section>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-900"
        >
          {message}
        </p>
      )}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold">
            {principal ? "Requests for review and history" : "Your requests"}
          </h2>
          <label className="sr-only" htmlFor="leave-status-filter">
            Filter requests by status
          </label>
          <select
            id="leave-status-filter"
            className={field}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">All statuses</option>
            {["pending", "approved", "rejected", "cancelled"].map((item) => (
              <option key={item} value={item}>
                {item[0]!.toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </div>
        {rows.map((row) => {
          const classTeacherCanReview =
            row.kind === "student" &&
            info.classes.some((item) => item.id === row.classId);
          const canReview = principal || classTeacherCanReview;
          const canCancelOwn =
            !principal &&
            row.kind === "teacher" &&
            row.personId === info.ownTeacherId;
          return (
            <article
              key={row.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-4"
            >
              <div className="min-w-48 flex-1">
                <p className="font-semibold">
                  {row.name} · {row.kind}
                  {row.classId
                    ? ` · ${info.classes.find((item) => item.id === row.classId)?.name ?? "Student"}`
                    : ""}
                </p>
                <p className="text-xs text-muted">
                  {row.startDate} – {row.endDate} · {row.reason}
                </p>
                <p className="text-xs capitalize text-muted">
                  {row.status}
                  {row.decisionNote ? ` · ${row.decisionNote}` : ""}
                </p>
                <p className="text-xs text-muted">
                  Requested by {row.requestedBy?.name ?? "Staff"}
                  {row.reviewedBy
                    ? ` · reviewed by ${row.reviewedBy.name}`
                    : ""}
                </p>
              </div>
              {row.status === "pending" && canReview ? (
                <div className="flex gap-2">
                  <button
                    disabled={mutations.decide.isPending}
                    onClick={() => void decide(row.id, "approve")}
                    className="rounded bg-emerald-700 px-3 py-2 text-xs text-white"
                  >
                    Approve
                  </button>
                  <button
                    disabled={mutations.decide.isPending}
                    onClick={() => void decide(row.id, "reject")}
                    className="rounded border px-3 py-2 text-xs"
                  >
                    Reject
                  </button>
                </div>
              ) : row.status === "pending" && canCancelOwn ? (
                <button
                  disabled={mutations.decide.isPending}
                  onClick={() => void decide(row.id, "cancel")}
                  className="rounded border px-3 py-2 text-xs"
                >
                  Cancel
                </button>
              ) : null}
            </article>
          );
        })}
        {requests.isLoading && (
          <p className="text-sm text-muted">Loading requests…</p>
        )}
        {requests.error && (
          <p role="alert">{getAcademicErrorMessage(requests.error)}</p>
        )}
        {!requests.isLoading && !rows.length && (
          <p className="rounded-xl border border-dashed border-line p-5 text-sm text-muted">
            No leave requests in this view.
          </p>
        )}
      </section>
    </div>
  );
}
