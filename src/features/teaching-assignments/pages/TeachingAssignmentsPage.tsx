import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router";
import { Plus, Save, Trash2, Undo2 } from "lucide-react";
import { useAcademicYears } from "@/features/academic-years";
import { useActiveTeachers, useSubjects } from "@/features/catalog";
import type { CatalogFilters } from "@/features/catalog";
import { useAuth } from "@/shared/auth/AuthContext";
import { getAcademicErrorMessage } from "@/shared/academic";
import type {
  TeachingAssignmentClass,
  TeachingAssignments,
  TeachingAssignmentsInput,
} from "../api/teachingAssignments.api";
import {
  useSaveTeachingAssignments,
  useTeachingAssignments,
} from "../hooks/useTeachingAssignments";

type SubjectDraft = {
  subjectId: string;
  name: string;
  code: string;
  subjectStatus: string;
  teacherIds: string[];
  periodsPerWeek: number;
  isElective: boolean;
  original: {
    teacherIds: string[];
    periodsPerWeek: number;
    isElective: boolean;
  } | null;
  remove: boolean;
};

type ClassDraft = { classTeacherId: string | null; subjects: SubjectDraft[] };

const inputClass =
  "h-10 rounded-lg border border-line bg-white px-3 text-sm text-ink";
const noClasses: TeachingAssignmentClass[] = [];
const assignedValuesEqual = (left: string[], right: string[]) =>
  [...left].sort().join("|") === [...right].sort().join("|");

function createDrafts(data: TeachingAssignments): Record<string, ClassDraft> {
  const result: Record<string, ClassDraft> = {};
  for (const schoolClass of data.classes) {
    result[schoolClass.id] = {
      classTeacherId: schoolClass.classTeacherId,
      subjects: data.subjectAssignments
        .filter((assignment) => assignment.classId === schoolClass.id)
        .map((assignment) => {
          const teacherIds = assignment.teacherIds.map((teacher) => teacher.id);
          return {
            subjectId: assignment.subject.id,
            name: assignment.subject.name,
            code: assignment.subject.code,
            subjectStatus: assignment.subject.status,
            teacherIds,
            periodsPerWeek: assignment.periodsPerWeek,
            isElective: assignment.isElective,
            original: {
              teacherIds,
              periodsPerWeek: assignment.periodsPerWeek,
              isElective: assignment.isElective,
            },
            remove: false,
          };
        }),
    };
  }
  return result;
}

function hasSubjectChanges(subject: SubjectDraft) {
  if (subject.remove) return Boolean(subject.original);
  if (!subject.original) return true;
  return (
    !assignedValuesEqual(subject.teacherIds, subject.original.teacherIds) ||
    subject.periodsPerWeek !== subject.original.periodsPerWeek ||
    subject.isElective !== subject.original.isElective
  );
}

export function TeachingAssignmentsPage() {
  const { institutionId = "" } = useParams();
  const { user } = useAuth();
  const canReadYears = Boolean(user?.permissions.includes("academicYear:read"));
  const canReadTeachers = Boolean(user?.permissions.includes("teacher:read"));
  const canReadSubjects = Boolean(user?.permissions.includes("subject:read"));
  const yearsQuery = useAcademicYears(institutionId, canReadYears, {
    page: 1,
    limit: 100,
  });
  const years = yearsQuery.data?.data ?? [];
  const [yearChoice, setYearChoice] = useState("");
  const academicYearId =
    yearChoice ||
    years.find((year) => year.status === "active")?.id ||
    years.find((year) => year.status !== "closed")?.id ||
    years[0]?.id ||
    "";
  const selectedYear = years.find((year) => year.id === academicYearId);
  const assignments = useTeachingAssignments(institutionId, academicYearId);
  const teachersQuery = useActiveTeachers(institutionId, canReadTeachers);
  const subjectFilters: CatalogFilters = {
    page: 1,
    limit: 100,
    status: "active",
  };
  const subjectsQuery = useSubjects(
    institutionId,
    subjectFilters,
    canReadSubjects,
  );
  const save = useSaveTeachingAssignments(institutionId);
  const [drafts, setDrafts] = useState<Record<string, ClassDraft>>({});
  const [newSubjects, setNewSubjects] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const initializedYear = useRef("");

  useEffect(() => {
    if (assignments.data && initializedYear.current !== academicYearId) {
      setDrafts(createDrafts(assignments.data));
      setNewSubjects({});
      setError("");
      setMessage("");
      initializedYear.current = academicYearId;
    }
  }, [academicYearId, assignments.data]);

  const schoolClasses = assignments.data?.classes ?? noClasses;
  const activeTeachers = teachersQuery.data?.data ?? [];
  const activeSubjects = subjectsQuery.data?.data ?? [];
  const visibleClasses = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    if (!normalizedSearch) return schoolClasses;
    return schoolClasses.filter((schoolClass) =>
      `${schoolClass.name} ${schoolClass.section} ${schoolClass.level}`
        .toLowerCase()
        .includes(normalizedSearch),
    );
  }, [schoolClasses, search]);

  const input = useMemo<TeachingAssignmentsInput | null>(() => {
    if (!assignments.data) return null;
    const classTeacherChanges = schoolClasses.flatMap((schoolClass) => {
      const draft = drafts[schoolClass.id];
      if (!draft || draft.classTeacherId === schoolClass.classTeacherId)
        return [];
      return [
        { classId: schoolClass.id, classTeacherId: draft.classTeacherId },
      ];
    });
    const subjectChanges: TeachingAssignmentsInput["subjectChanges"] = [];

    for (const schoolClass of schoolClasses) {
      const draft = drafts[schoolClass.id];
      if (!draft) continue;
      for (const subject of draft.subjects) {
        if (!hasSubjectChanges(subject)) continue;
        if (subject.remove) {
          subjectChanges.push({
            action: "remove",
            classId: schoolClass.id,
            subjectId: subject.subjectId,
          });
        } else {
          subjectChanges.push({
            action: "upsert",
            classId: schoolClass.id,
            subjectId: subject.subjectId,
            teacherIds: subject.teacherIds,
            periodsPerWeek: subject.periodsPerWeek,
            isElective: subject.isElective,
          });
        }
      }
    }

    if (!classTeacherChanges.length && !subjectChanges.length) return null;
    return { academicYearId, classTeacherChanges, subjectChanges };
  }, [academicYearId, assignments.data, drafts, schoolClasses]);

  function updateClassDraft(
    classId: string,
    update: (draft: ClassDraft) => ClassDraft,
  ) {
    setDrafts((current) => {
      const draft = current[classId];
      if (!draft) return current;
      return { ...current, [classId]: update(draft) };
    });
    setMessage("");
  }

  function addSubject(schoolClass: TeachingAssignmentClass) {
    const subjectId = newSubjects[schoolClass.id];
    const subject = activeSubjects.find((item) => item.id === subjectId);
    if (!subject) return;
    updateClassDraft(schoolClass.id, (draft) => ({
      ...draft,
      subjects: [
        ...draft.subjects,
        {
          subjectId: subject.id,
          name: subject.name,
          code: subject.code,
          subjectStatus: subject.status,
          teacherIds: [],
          periodsPerWeek: 1,
          isElective: false,
          original: null,
          remove: false,
        },
      ],
    }));
    setNewSubjects((current) => ({ ...current, [schoolClass.id]: "" }));
  }

  function changeSubject(
    classId: string,
    subjectId: string,
    update: (subject: SubjectDraft) => SubjectDraft,
  ) {
    updateClassDraft(classId, (draft) => ({
      ...draft,
      subjects: draft.subjects.map((subject) =>
        subject.subjectId === subjectId ? update(subject) : subject,
      ),
    }));
  }

  async function submit() {
    if (!input) return;
    setError("");
    setMessage("");
    try {
      await save.mutateAsync(input);
      const refreshed = await assignments.refetch();
      if (refreshed.data) {
        setDrafts(createDrafts(refreshed.data));
        setNewSubjects({});
        initializedYear.current = academicYearId;
      }
      setMessage("Teaching assignments saved.");
    } catch (cause) {
      setError(getAcademicErrorMessage(cause));
    }
  }

  if (yearsQuery.isLoading) {
    return <p role="status">Loading academic years…</p>;
  }

  if (yearsQuery.error) {
    return (
      <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">
        {getAcademicErrorMessage(yearsQuery.error)}
      </p>
    );
  }

  const canEdit = selectedYear?.status !== "closed";
  const missingOptionPermission = !canReadTeachers || !canReadSubjects;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            Academic setup
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink">
            Teaching assignments
          </h1>
          <p className="mt-1 text-sm text-muted">
            Assign a class teacher and set up subject teachers across classes.
          </p>
        </div>
        <label className="grid gap-1 text-xs font-semibold">
          Academic year
          <select
            className={inputClass}
            value={academicYearId}
            onChange={(event) => setYearChoice(event.target.value)}
          >
            {years.map((year) => (
              <option key={year.id} value={year.id}>
                {year.name} · {year.status}
              </option>
            ))}
          </select>
        </label>
      </header>

      {selectedYear?.status === "closed" && (
        <p
          role="status"
          className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          This academic year is closed. Assignments can be viewed but not
          changed.
        </p>
      )}
      {missingOptionPermission && (
        <p
          role="status"
          className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
        >
          Teacher and subject choices require teacher:read and subject:read
          permissions.
        </p>
      )}
      {teachersQuery.error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
        >
          Teacher choices could not be loaded:{" "}
          {getAcademicErrorMessage(teachersQuery.error)}
        </p>
      )}
      {subjectsQuery.error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
        >
          Subject choices could not be loaded:{" "}
          {getAcademicErrorMessage(subjectsQuery.error)}
        </p>
      )}
      {assignments.error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
        >
          {getAcademicErrorMessage(assignments.error)}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="rounded-xl bg-green-50 p-4 text-sm text-green-900"
        >
          {message}
        </p>
      )}

      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
        <label className="grid min-w-56 flex-1 gap-1 text-xs font-semibold">
          Find a class
          <input
            className={inputClass}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Class, section or level"
          />
        </label>
        <p className="text-xs text-muted">
          {schoolClasses.length} classes · changes are saved together
        </p>
        <button
          type="button"
          onClick={() => void submit()}
          disabled={
            !input || !canEdit || save.isPending || missingOptionPermission
          }
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Save size={15} />
          {save.isPending ? "Saving…" : "Save all changes"}
        </button>
      </section>

      {assignments.isLoading ? (
        <p role="status" className="rounded-xl bg-white p-5 text-sm text-muted">
          Loading classes and assignments…
        </p>
      ) : visibleClasses.length ? (
        <div className="space-y-4">
          {visibleClasses.map((schoolClass) => {
            const draft = drafts[schoolClass.id];
            const archived = schoolClass.status === "archived";
            const teacherChoices = activeTeachers.filter(
              (teacher) => teacher.status === "active",
            );
            const assignedSubjectIds = new Set(
              (draft?.subjects ?? []).map((subject) => subject.subjectId),
            );
            const availableSubjects = activeSubjects.filter(
              (subject) => !assignedSubjectIds.has(subject.id),
            );

            return (
              <article
                key={schoolClass.id}
                className="rounded-2xl border border-line bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      {schoolClass.name}
                      {schoolClass.section ? ` · ${schoolClass.section}` : ""}
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      {schoolClass.level} · Term {schoolClass.term} ·{" "}
                      {schoolClass.status}
                    </p>
                  </div>
                  {!schoolClass.classTeacherId && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900">
                      Class teacher unassigned
                    </span>
                  )}
                </div>

                <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(220px,.7fr)_minmax(0,1.3fr)]">
                  <label className="grid content-start gap-1 text-xs font-semibold">
                    Class teacher
                    <select
                      className={inputClass}
                      value={draft?.classTeacherId ?? ""}
                      disabled={
                        !draft || !canEdit || archived || !canReadTeachers
                      }
                      onChange={(event) =>
                        updateClassDraft(schoolClass.id, (current) => ({
                          ...current,
                          classTeacherId: event.target.value || null,
                        }))
                      }
                    >
                      <option value="">Unassigned</option>
                      {schoolClass.classTeacher &&
                        !teacherChoices.some(
                          (teacher) =>
                            teacher.id === schoolClass.classTeacherId,
                        ) && (
                          <option value={schoolClass.classTeacher.id}>
                            {schoolClass.classTeacher.name} ·{" "}
                            {schoolClass.classTeacher.status}
                          </option>
                        )}
                      {teacherChoices.map((teacher) => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.name} · {teacher.employeeNo}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="space-y-3">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">
                          Subjects and teachers
                        </h3>
                        <p className="mt-1 text-xs text-muted">
                          Teachers are optional; multiple teachers may share a
                          subject.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <select
                          aria-label={`Subject to add to ${schoolClass.name} ${schoolClass.section}`}
                          className={inputClass}
                          value={newSubjects[schoolClass.id] ?? ""}
                          disabled={!canEdit || archived || !canReadSubjects}
                          onChange={(event) =>
                            setNewSubjects((current) => ({
                              ...current,
                              [schoolClass.id]: event.target.value,
                            }))
                          }
                        >
                          <option value="">Choose active subject</option>
                          {availableSubjects.map((subject) => (
                            <option key={subject.id} value={subject.id}>
                              {subject.name} · {subject.code}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          aria-label={`Add subject to ${schoolClass.name} ${schoolClass.section}`}
                          onClick={() => addSubject(schoolClass)}
                          disabled={
                            !newSubjects[schoolClass.id] || !canEdit || archived
                          }
                          className="inline-flex h-10 items-center gap-1 rounded-lg border border-line px-3 text-xs font-semibold disabled:opacity-40"
                        >
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    </div>

                    {draft?.subjects.map((subject) => {
                      const existingTeachers = subject.original
                        ? schoolClass &&
                          assignments.data?.subjectAssignments.find(
                            (assignment) =>
                              assignment.classId === schoolClass.id &&
                              assignment.subject.id === subject.subjectId,
                          )?.teacherIds
                        : [];
                      const teacherOptions = [
                        ...(existingTeachers ?? []),
                        ...teacherChoices.filter(
                          (teacher) =>
                            !existingTeachers?.some(
                              (existing) => existing.id === teacher.id,
                            ),
                        ),
                      ];

                      return (
                        <div
                          key={subject.subjectId}
                          className={`rounded-xl border p-3 ${subject.remove ? "border-amber-200 bg-amber-50" : "border-line bg-slate-50/70"}`}
                        >
                          <div className="flex flex-wrap items-start gap-3">
                            <div className="min-w-40 flex-1">
                              <p className="text-sm font-semibold text-ink">
                                {subject.name}{" "}
                                <span className="font-normal text-muted">
                                  · {subject.code}
                                </span>
                              </p>
                              {subject.subjectStatus !== "active" && (
                                <p className="mt-1 text-xs text-amber-800">
                                  Subject is {subject.subjectStatus}; choose an
                                  active subject to replace it.
                                </p>
                              )}
                              {subject.remove && (
                                <p className="mt-1 text-xs text-amber-900">
                                  This subject will be removed when saved.
                                </p>
                              )}
                            </div>
                            {!subject.remove && (
                              <>
                                <label className="grid gap-1 text-xs font-semibold">
                                  Periods per week
                                  <input
                                    type="number"
                                    min={1}
                                    step={1}
                                    className={`${inputClass} w-28`}
                                    value={subject.periodsPerWeek}
                                    disabled={
                                      !canEdit ||
                                      archived ||
                                      subject.subjectStatus !== "active"
                                    }
                                    onChange={(event) =>
                                      changeSubject(
                                        schoolClass.id,
                                        subject.subjectId,
                                        (current) => ({
                                          ...current,
                                          periodsPerWeek: Number(
                                            event.target.value,
                                          ),
                                        }),
                                      )
                                    }
                                  />
                                </label>
                                <label className="flex items-center gap-2 self-end pb-2 text-xs font-medium text-slate-700">
                                  <input
                                    type="checkbox"
                                    checked={subject.isElective}
                                    disabled={
                                      !canEdit ||
                                      archived ||
                                      subject.subjectStatus !== "active"
                                    }
                                    onChange={(event) =>
                                      changeSubject(
                                        schoolClass.id,
                                        subject.subjectId,
                                        (current) => ({
                                          ...current,
                                          isElective: event.target.checked,
                                        }),
                                      )
                                    }
                                    className="size-4 accent-violet-600"
                                  />
                                  Elective
                                </label>
                                <button
                                  type="button"
                                  aria-label={`Remove ${subject.name} from ${schoolClass.name}`}
                                  disabled={!canEdit || archived}
                                  onClick={() => {
                                    if (!subject.original) {
                                      updateClassDraft(
                                        schoolClass.id,
                                        (current) => ({
                                          ...current,
                                          subjects: current.subjects.filter(
                                            (item) =>
                                              item.subjectId !==
                                              subject.subjectId,
                                          ),
                                        }),
                                      );
                                      return;
                                    }
                                    changeSubject(
                                      schoolClass.id,
                                      subject.subjectId,
                                      (current) => ({
                                        ...current,
                                        remove: true,
                                      }),
                                    );
                                  }}
                                  className="grid size-9 place-items-center self-end rounded-lg text-red-700 hover:bg-red-50 disabled:opacity-40"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </>
                            )}
                            {subject.remove && subject.original && (
                              <button
                                type="button"
                                onClick={() =>
                                  changeSubject(
                                    schoolClass.id,
                                    subject.subjectId,
                                    (current) => ({
                                      ...current,
                                      remove: false,
                                    }),
                                  )
                                }
                                className="inline-flex h-9 items-center gap-1 rounded-lg border border-line bg-white px-3 text-xs font-semibold"
                              >
                                <Undo2 size={14} /> Undo
                              </button>
                            )}
                          </div>
                          {!subject.remove && (
                            <details className="mt-2">
                              <summary className="cursor-pointer text-xs font-semibold text-brand">
                                {subject.teacherIds.length
                                  ? `${subject.teacherIds.length} teacher${subject.teacherIds.length === 1 ? "" : "s"} assigned`
                                  : "No subject teacher assigned"}
                              </summary>
                              <div className="mt-2 grid gap-1 rounded-lg border border-line bg-white p-2 sm:grid-cols-2">
                                {teacherOptions.map((teacher) => {
                                  const selected = subject.teacherIds.includes(
                                    teacher.id,
                                  );
                                  const active = teacher.status === "active";
                                  return (
                                    <label
                                      key={teacher.id}
                                      className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-slate-50"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={selected}
                                        disabled={
                                          (!active && !selected) ||
                                          !canEdit ||
                                          archived ||
                                          subject.subjectStatus !== "active" ||
                                          !canReadTeachers
                                        }
                                        onChange={() =>
                                          changeSubject(
                                            schoolClass.id,
                                            subject.subjectId,
                                            (current) => ({
                                              ...current,
                                              teacherIds: selected
                                                ? current.teacherIds.filter(
                                                    (id) => id !== teacher.id,
                                                  )
                                                : [
                                                    ...current.teacherIds,
                                                    teacher.id,
                                                  ],
                                            }),
                                          )
                                        }
                                        className="size-4 accent-violet-600"
                                      />
                                      <span className="min-w-0 flex-1 truncate">
                                        {teacher.name} · {teacher.employeeNo}
                                      </span>
                                      {!active && (
                                        <span className="text-amber-800">
                                          {selected
                                            ? "Inactive · remove"
                                            : "Inactive"}
                                        </span>
                                      )}
                                    </label>
                                  );
                                })}
                                {!teacherOptions.length && (
                                  <p className="px-2 py-2 text-xs text-muted">
                                    No teachers are available.
                                  </p>
                                )}
                              </div>
                            </details>
                          )}
                        </div>
                      );
                    })}
                    {!draft?.subjects.length && (
                      <p className="rounded-xl border border-dashed border-line p-4 text-xs text-muted">
                        No subjects assigned to this class yet.
                      </p>
                    )}
                  </div>
                </div>
                {archived && (
                  <p className="mt-3 text-xs text-muted">
                    Archived classes are read only.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      ) : assignments.data ? (
        <p className="rounded-xl border border-dashed border-line bg-white p-6 text-sm text-muted">
          {search
            ? "No classes match this search."
            : "No classes exist in this academic year."}
        </p>
      ) : null}
    </div>
  );
}
