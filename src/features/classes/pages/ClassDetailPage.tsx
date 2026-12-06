import { useState } from "react";
import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react";
import { Link, useParams, useSearchParams } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { useAcademicYears } from "@/features/academic-years";
import { useDepartments } from "@/features/catalog";
import { useTeachers } from "@/features/teachers";
import { ApiError } from "@/shared/api/ApiError";
import {
  AcademicConfirmDialog,
  AcademicPageHeader,
  getAcademicErrorMessage,
} from "@/shared/academic";
import { useClass, useClassMutations } from "../hooks/classes.hooks";
import { ClassFormDialog } from "../components/ClassFormDialog";
import { ClassSubjectsTab } from "@/features/class-subjects";
import {
  useAttendanceContext,
  useAttendanceSummary,
  AttendanceChart,
  ClassMonthlyAttendance,
} from "@/features/attendance";
import { ClassStudentsTab } from "@/features/enrollments";

export function ClassDetailPage() {
  const { institutionId = "", classId = "" } = useParams();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const attendanceContext = useAttendanceContext(institutionId);
  const classQuery = useClass(
    institutionId,
    classId,
    Boolean(user?.permissions.includes("class:read")),
  );
  const canReadYear = Boolean(user?.permissions.includes("academicYear:read"));
  const years = useAcademicYears(institutionId, canReadYear, {
    page: 1,
    limit: 100,
  });
  const record = classQuery.data;
  const year = years.data?.data.find(
    (item) => item.id === record?.academicYearId,
  );
  const isReadOnly = year?.status === "closed";
  const currentAttendanceYear = year?.id ?? "";
  const attendanceTo =
    year &&
    attendanceContext.data?.today &&
    attendanceContext.data.today > year.endDate
      ? year.endDate
      : (attendanceContext.data?.today ?? "");
  const attendanceSummary = useAttendanceSummary(
    institutionId,
    currentAttendanceYear,
    year?.startDate ?? "",
    attendanceTo,
    classId,
  );
  const canReadDepartment = Boolean(
    user?.permissions.includes("department:read"),
  );
  const canReadTeacher = Boolean(user?.permissions.includes("teacher:read"));
  const departments = useDepartments(
    institutionId,
    { page: 1, limit: 100 },
    canReadDepartment,
  );
  const teachers = useTeachers(
    institutionId,
    { page: 1, limit: 100 },
    canReadTeacher,
  );
  const mutations = useClassMutations(institutionId, classId);
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState<"archive" | "delete" | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  if (classQuery.isLoading)
    return (
      <div role="status" className="h-48 animate-pulse rounded-2xl bg-white" />
    );
  if (classQuery.error || !record)
    return (
      <section
        role="alert"
        className="rounded-2xl border border-line bg-white p-6 text-sm text-muted"
      >
        {classQuery.error instanceof ApiError && classQuery.error.status === 403
          ? "You don’t have permission to view classes, or your teacher profile is missing."
          : classQuery.error instanceof ApiError &&
              classQuery.error.status === 404
            ? "This class was not found or is not assigned to your teacher account."
            : "Class details could not be loaded."}
      </section>
    );
  const canUpdate = Boolean(
    user?.permissions.includes("class:update") &&
    !isReadOnly &&
    record.status === "active",
  );
  const canDelete = Boolean(
    user?.permissions.includes("class:delete") && !isReadOnly,
  );
  const selectedTab =
    params.get("tab") === "subjects"
      ? 1
      : params.get("tab") === "students"
        ? 2
        : params.get("tab") === "attendance"
          ? 3
          : 0;
  const teacherName = (id: string | null) =>
    id
      ? (teachers.data?.data.find((teacher) => teacher.id === id)?.name ??
        `Teacher · ${id.slice(-6)}`)
      : "Not assigned";
  async function commit() {
    if (!confirm) return;
    setError("");
    try {
      if (confirm === "archive") {
        await mutations.update.mutateAsync({
          targetClassId: classId,
          input: { status: "archived" },
        });
        setSuccess("Class archived.");
      } else {
        await mutations.remove.mutateAsync(classId);
        setSuccess("Class deleted.");
      }
      setConfirm(null);
    } catch (cause) {
      setError(getAcademicErrorMessage(cause));
    }
  }
  const listHref = `/institutions/${institutionId}/classes${params.toString() ? `?${params.toString()}` : ""}`;
  return (
    <div className="space-y-6">
      <AcademicPageHeader
        institutionId={institutionId}
        eyebrow="Classes"
        title={`${record.name}${record.section ? ` · ${record.section}` : ""}`}
        description={`${year?.name ?? "Academic year"} · ${record.term === 0 ? "School term" : `Term ${record.term}`} · ${record.level}`}
        action={
          <>
            {canUpdate && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="h-10 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-slate-700"
              >
                Edit class
              </button>
            )}
            {canUpdate && record.status === "active" && (
              <button
                type="button"
                onClick={() => setConfirm("archive")}
                className="h-10 rounded-lg border border-amber-200 bg-white px-4 text-sm font-semibold text-amber-800"
              >
                Archive
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => setConfirm("delete")}
                className="h-10 rounded-lg border border-red-200 bg-white px-4 text-sm font-semibold text-red-700"
              >
                Delete
              </button>
            )}
          </>
        }
      />
      {success && (
        <p
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-900"
        >
          {success}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {isReadOnly && (
        <p
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          This class belongs to a closed year and is read only.
        </p>
      )}
      {record.status === "archived" && (
        <p
          role="status"
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
        >
          This class has been archived.
        </p>
      )}
      <TabGroup
        selectedIndex={selectedTab}
        onChange={(index) =>
          setParams((previous) => {
            const next = new URLSearchParams(previous);
            if (index === 1) next.set("tab", "subjects");
            else if (index === 2) next.set("tab", "students");
            else if (index === 3) next.set("tab", "attendance");
            else next.delete("tab");
            return next;
          })
        }
      >
        <TabList
          aria-label="Class details"
          className="flex w-fit gap-1 rounded-xl border border-line bg-white p-1 shadow-sm"
        >
          <Tab
            className={({ selected }) =>
              `rounded-lg px-4 py-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${selected ? "bg-violet-50 text-brand" : "text-slate-600 hover:bg-slate-50"}`
            }
          >
            Overview
          </Tab>
          <Tab
            className={({ selected }) =>
              `rounded-lg px-4 py-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${selected ? "bg-violet-50 text-brand" : "text-slate-600 hover:bg-slate-50"}`
            }
          >
            Subjects
          </Tab>
          <Tab
            className={({ selected }) =>
              `rounded-lg px-4 py-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${selected ? "bg-violet-50 text-brand" : "text-slate-600 hover:bg-slate-50"}`
            }
          >
            Students
          </Tab>
          <Tab
            className={({ selected }) =>
              `rounded-lg px-4 py-2 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${selected ? "bg-violet-50 text-brand" : "text-slate-600 hover:bg-slate-50"}`
            }
          >
            Attendance
          </Tab>
        </TabList>
        <TabPanels className="mt-4">
          <TabPanel className="rounded-2xl border border-line bg-white p-5 shadow-sm focus:outline-none sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">
                  Class overview
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Class information for the selected academic year.
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${record.status === "active" ? "bg-green-50 text-green-800" : "bg-slate-100 text-slate-700"}`}
              >
                {record.status === "active" ? "Active" : "Archived"}
              </span>
            </div>
            <dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              <Info
                label="Academic year"
                value={year?.name ?? record.academicYearId}
              />
              <Info
                label="Term"
                value={
                  record.term === 0 ? "School · term 0" : String(record.term)
                }
              />
              <Info label="Level" value={record.level} />
              <Info
                label="Department"
                value={
                  canReadDepartment
                    ? (departments.data?.data.find(
                        (department) => department.id === record.departmentId,
                      )?.name ??
                      (record.departmentId
                        ? `Department · ${record.departmentId.slice(-6)}`
                        : "Not assigned"))
                    : "Not available to your account"
                }
              />
              <Info
                label="Class teacher"
                value={
                  canReadTeacher
                    ? teacherName(record.classTeacherId)
                    : "Not available to your account"
                }
              />
              <Info
                label="Co-teachers"
                value={
                  canReadTeacher
                    ? record.coTeacherIds
                        .map((id) => teacherName(id))
                        .join(", ") || "None"
                    : "Not available to your account"
                }
              />
              <Info
                label="Student strength"
                value={`${record.activeCount} of ${record.capacity}`}
              />
              <Info label="Room" value={record.room || "Not provided"} />
            </dl>
          </TabPanel>
          <TabPanel className="focus:outline-none">
            <ClassSubjectsTab
              active={selectedTab === 1}
              institutionId={institutionId}
              classId={classId}
              academicYearId={record.academicYearId}
              readOnly={Boolean(isReadOnly)}
              classStatus={record.status}
            />
          </TabPanel>
          <TabPanel className="focus:outline-none">
            <ClassStudentsTab
              active={selectedTab === 2}
              institutionId={institutionId}
              classId={classId}
              yearId={record.academicYearId}
              term={record.term}
              readOnly={Boolean(isReadOnly)}
              classStatus={record.status}
            />
          </TabPanel>
          <TabPanel className="space-y-4 focus:outline-none">
            {attendanceSummary.data ? (
              <>
                <AttendanceChart
                  title="Class attendance"
                  daily={attendanceSummary.data.students.daily}
                />
                <ClassMonthlyAttendance
                  institutionId={institutionId}
                  classId={classId}
                  yearId={record.academicYearId}
                  yearStart={year?.startDate ?? ""}
                  yearEnd={year?.endDate ?? ""}
                  today={attendanceContext.data?.today ?? ""}
                />
                <section className="rounded-2xl border border-line bg-white p-5">
                  <h2 className="font-semibold">Student attendance summary</h2>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-xs text-muted">
                          <th className="py-2">Student</th>
                          <th>Present</th>
                          <th>Absent</th>
                          <th>Leave applied</th>
                          <th>Attendance rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendanceSummary.data.students.people.map(
                          (student) => (
                            <tr
                              key={student.personId}
                              className="border-t border-line"
                            >
                              <td className="py-2 font-medium">
                                {student.name}
                              </td>
                              <td>{student.present}</td>
                              <td>{student.absent}</td>
                              <td>{student.leave_applied}</td>
                              <td>
                                {student.percentage === null
                                  ? "N/A"
                                  : `${student.percentage}%`}
                              </td>
                            </tr>
                          ),
                        )}
                      </tbody>
                    </table>
                    {!attendanceSummary.data.students.people.length && (
                      <p className="py-4 text-sm text-muted">
                        No student attendance has been recorded in this period.
                      </p>
                    )}
                  </div>
                </section>
              </>
            ) : (
              <p className="rounded-xl bg-white p-5 text-sm text-muted">
                Attendance summary is loading or unavailable.
              </p>
            )}
          </TabPanel>
        </TabPanels>
      </TabGroup>
      <Link
        to={listHref}
        className="inline-flex text-sm font-semibold text-brand no-underline"
      >
        ← Back to classes
      </Link>
      <ClassFormDialog
        key={`${classId}-${editing}`}
        open={editing}
        record={record}
        institutionId={institutionId}
        yearId={record.academicYearId}
        yearLabel={year?.name ?? "Academic year"}
        term={record.term}
        institutionType={user?.institution?.type ?? "school"}
        canReadDepartments={canReadDepartment}
        canReadTeachers={canReadTeacher}
        onClose={() => setEditing(false)}
        onSuccess={() => {
          setEditing(false);
          setSuccess("Class updated.");
        }}
      />
      {confirm && (
        <AcademicConfirmDialog
          open
          title={confirm === "archive" ? "Archive class?" : "Delete class?"}
          description={
            confirm === "archive"
              ? "The class will become read only. Its history stays in this academic year."
              : "Deletion removes the class and its subject assignments. The backend blocks deletion while academic records use it."
          }
          recordName={`${record.name}${record.section ? ` · ${record.section}` : ""}`}
          confirmLabel={
            confirm === "archive" ? "Archive class" : "Delete class"
          }
          destructive={confirm === "delete"}
          pending={mutations.update.isPending || mutations.remove.isPending}
          error={error}
          onCancel={() => setConfirm(null)}
          onConfirm={() => void commit()}
        />
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold text-ink">
        {value}
      </dd>
    </div>
  );
}
