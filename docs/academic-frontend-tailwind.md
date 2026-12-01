Frontend Implementation Guide: Academic Module (Tailwind)

Dec 1, 2026 · @priyanshu

Command to start your agent

Download this doc as Markdown, save it as docs/academic-frontend-tailwind.md, put the backend spec in docs/academic-backend-spec.md, then paste this.

text
Read docs/academic-frontend-tailwind.md and docs/academic-backend-spec.md
completely. The frontend already exists and uses Tailwind CSS. Add the
academic module to it. Do not create a new app, do not add Material UI or
another styled component library, and do not rewrite working screens.

First do the audit in the guide: read the existing frontend and the backend
routes, validations and response shapes. Report what you will reuse, what is
missing, conflicts, backend gaps and anything unclear. Ask before adding
any package or changing the backend. Wait for my answers.

Then build one story at a time, starting with FA-0, only when its backend
story is done. Run typecheck, lint, tests and build, show screenshots at
360px and 1440px, tick only what you verified, commit, and wait.
Rules and audit

The existing frontend decides how things are done. Where an example in this guide differs from it, follow the existing code. This guide replaces any earlier Material UI frontend notes.

Rules

Reuse the existing layout, sidebar, router, API client, auth state, permission checks, components and Tailwind tokens.
Keep the installed Tailwind version. No upgrade and no second styling system.
No raw hex colours or one-off arbitrary values where a token exists.
Write full class names. Tailwind cannot detect built strings such as bg-${color}-100; use a lookup object.
Pages compose components. API calls live in api/, server state in hooks/.
No mocked data in app code and no invented APIs. The backend code is the truth for fields and shapes.
Show menus and actions by permission, not role name. Do not call an API the user has no permission for.
No fee, attendance, exam or timetable screens.

Audit before any code

[ ] React, TypeScript, Tailwind and router versions, and the scripts that exist
[ ] Folder structure and naming style
[ ] API client: base URL, token refresh, response and error handling
[ ] Auth state: user, permissions, institution, route guards
[ ] Server data library, form library and validation library
[ ] Existing components from the list in the next section
[ ] Existing student screens that must move to the new student model
[ ] Which backend stories (S-0, M-1 to M-10) are done

Use what is installed. If something is missing, propose it and wait.

Need	Suggestion if missing
Server data and caching	TanStack Query
Forms and validation	React Hook Form with zod
Dialogs, menus, comboboxes, tabs	Headless UI or Radix UI
Complex tables	TanStack Table; a plain table is fine for simple lists
Structure and shared components

Fit this into the existing folders. Create a feature folder only when its story starts.

text
src/
  features/
    academic-years/  departments/  subjects/       teachers/
    classes/         class-subjects/               students/
    enrollments/     setup/        promotion/
      api/         one file per resource, request functions only
      hooks/       queries and mutations
      components/  tables, forms, dialogs for this feature
      pages/       route screens
      schemas/     zod schemas matching backend validation
      types.ts
      index.ts     the only file other features import
  shared/
    academic/      useSelectedYear, useSelectedTerm, YearSelector,
                   TermSelector, YearStatusBadge, ReadOnlyBanner
    components/ui/ shared Tailwind components

Build only the missing components, and only when a story first needs them.

Component	Must do
PageHeader	Title, description, actions that wrap on mobile
DataTable, Pagination	Loading, empty and error states; horizontal scroll on small screens
FilterBar, SearchInput	Debounced search, values kept in the URL
FormField, Input, Select, DateInput	Label, hint, linked error message
AsyncCombobox	Server search, keyboard support, shows the current value
Modal, ConfirmDialog	Focus trap, Escape to close, pending state, optional type-to-confirm
Tabs, Stepper	Keyboard support; active tab or step kept in the URL
Badge, Banner, Toast	Status shown by text as well as colour
EmptyState, ErrorState, Skeleton	One next action; retry on errors
FileUpload, ProgressBar	Type and size check, progress

Use the headless library for dialogs and comboboxes instead of writing focus handling by hand.

Shared code patterns

These examples assume React Router and TanStack Query, and have not been run against your code. Adapt names, such as id or _id.

Selected year lives in the URL, so refresh and shared links keep it.

ts
export function useSelectedYear(years: AcademicYear[]) {
  const [params, setParams] = useSearchParams();
  const newest = (status: AcademicYear['status']) =>
    years
      .filter((y) => y.status === status)
      .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];

  const year =
    years.find((y) => y.id === params.get('year')) ??
    newest('active') ?? newest('draft') ?? newest('closed');

  const selectYear = (id: string) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('year', id);
      next.delete('page');
      return next;
    });

  return { year, selectYear, isReadOnly: year?.status === 'closed' };
}
Preserve year and term in sidebar links. Show the term selector only for colleges; schools always use term 0.
Selecting a year never activates it.
A user without academicYear:read gets no year selector and no year calls.

What a closed year locks: classes, subject assignments, enrollments, roll numbers and results of that year. Teachers, students, departments and subjects are not tied to a year and stay editable.

ts
const canEdit = can('class:update') && !isReadOnly;

Query keys include the institution and every filter.

ts
export const classKeys = {
  all: (institutionId: string) => ['institution', institutionId, 'classes'] as const,
  list: (institutionId: string, filters: ClassFilters) =>
    [...classKeys.all(institutionId), 'list', filters] as const,
  detail: (institutionId: string, classId: string) =>
    [...classKeys.all(institutionId), 'detail', classId] as const,
};

After a change, invalidate the affected lists, class details (strength) and setup status.

Status styles use full class names.

tsx
const yearStyles = {
  draft: 'bg-amber-100 text-amber-800',
  active: 'bg-green-100 text-green-800',
  closed: 'bg-slate-200 text-slate-700',
} as const;

Errors are mapped in one file from error.code; show error.details where they list the blocking records.

Code	What the user is told
YEAR_OVERLAP	Dates overlap another year
YEAR_CLOSED	This year is read-only; refetch it
CLOSE_BLOCKED	List what must be finished before closing
IN_USE	List or name what still uses the record
USE_TEACHER_MODULE	Manage this person under Teachers
TEACHER_NOT_ACTIVE	Choose an active teacher
TEACHER_ASSIGNED	Remove the listed assignments first
CLASS_FULL	No seats left; show capacity
RESULT_LOCKED	Withdraw the next enrollment first

For 403 show a no-access state, for 404 a not-found state, and keep form values after any failed save.

Screens and backend gaps

Screen paths start with /institutions/:institutionId. API paths below use :i for /api/v1/institutions/:institutionId.

Screen path	Screen	Needs
/setup	Setup checklist	academic:viewAll
/academic-years	Years	academicYear:read
/departments	Departments	department:read
/subjects	Subjects	subject:read
/teachers	Teacher list	teacher:read
/teachers/new	Add teacher	teacher:create
/teachers/:teacherId	Teacher detail	teacher:read
/classes	Class list	class:read
/classes/:classId	Class detail with tabs	class:read
/students	Student list	student:read
/students/new	Add student	student:create
/students/import	CSV import	student:create
/students/:studentId	Profile and history	student:read
/promotion	Promotion	enrollment:promote

Sidebar groups: Setup; Academics (years, departments, subjects, classes, promotion); People (teachers, students).

Users without academic:viewAll (teachers): they see only what the backend returns for their classes, and only admission number, name, date of birth, gender and status for students. Handle 403 as a missing teacher profile or no access, and 404 as not assigned. By default they cannot read departments or teachers, so those filters and calls are hidden.

Backend gaps to settle first. The backend spec does not clearly provide these. Check the code, then approve changes.

Gap	Proposed change	Blocks
Teachers cannot read the institution, but the app needs its type for terms	Return institution name and type from /auth/me	FA-0
No API lists a teacher's assignments	GET :i/teachers/:teacherId/assignments?academicYearId=	FA-3, FA-5
Setting a department head has no defined request	PATCH department with hodTeacherId, null to clear	FA-3
Related names may be missing from lists	Return teacher, subject and student names	FA-4 onward
Request and response shapes are undefined for teacher leave, copy reports, CSV upload field, import job, roll numbers and promotion preview	Document them in the API docs	FA-3 to FA-9
Results request size limit is undefined	Allow 200 items, matching commit	FA-9
FA-0: foundation

Needs backend S-0 and M-1.

[x] Audit report approved
[ ] Sidebar items and route guards use screen permissions; add each item with its story
[x] Year and term selectors, status badge and read-only banner work and have tests
[x] Error mapping and any shared components needed by FA-1 exist
[x] With no year, authorised users see "Create academic year"

FA-0 note: no academic destination links or routes were added; each will be added with its screen story. The remaining checkbox is therefore not yet applicable.
FA-1: academic years

Needs M-1. APIs: POST, GET :i/academic-years; GET, PATCH, DELETE :i/academic-years/:yearId; POST .../activate, .../close.

[x] Table with name, dates, status; create and edit form with end after start
[x] Activate is offered only for draft years and warns that the current year closes permanently
[x] Close is offered only for the active year and requires typing its name
[x] Activate and close need academicYear:activate; blocked responses list the reasons
[x] Delete is offered only for draft years; explain the refusal if it is not empty
FA-2: departments and subjects

Needs M-2 and M-3. APIs: :i/departments and :i/subjects, each with create, list, read, update, delete.

[x] Tables with create and edit in a modal; status editable only on update
[x] Codes are uppercased; duplicate and in-use errors are clear
[x] Subject filters for type, department and status
[x] Pickers offer only active records but still display an inactive current value
FA-3: teachers

Needs M-4. APIs: POST, GET :i/teachers; GET, PATCH :i/teachers/:teacherId; POST .../leave.

[x] List, add and edit with name, email, phone, employee number, department, joining date
[x] Success says an invite will be sent; email is read-only after creation
[x] Mark left warns that sign-in stops; blocked cases list assignments
[ ] Detail shows assignments once the API exists (blocked: backend has no teacher assignments list)
[x] Department form sets and clears the head
[x] Existing user and own-profile screens block teacher-role creation and, for teacher profiles, name, phone and role edits, delete and reactivation, linking to Teachers where permitted
FA-4: classes

Needs M-5. APIs: POST, GET :i/classes; GET, PATCH, DELETE :i/classes/:classId; POST :i/classes/copy.

[x] List always sends academicYearId; filters by term and, where permitted, department
[x] Columns: class, section, class teacher, strength against capacity, status
[x] Form: name, section, term, level, capacity, department, class teacher, co-teachers, room
[x] Year and term are fixed after creation; archive and delete are confirmed
[x] Copy dialog picks source and target years and shows skipped classes and omitted teachers
FA-5: subject assignments

Needs M-6. APIs: GET, POST :i/classes/:classId/subjects; POST .../subjects/copy; PATCH, DELETE :i/class-subjects/:id.

[x] Class detail Subjects tab: subject, teachers, periods per week, elective badge
[x] Add, edit and remove with class:update; teachers may be empty and are clearly marked missing
[x] Subject cannot be changed on edit
[x] Copy from another class reports skipped subjects and omitted teachers
FA-6: students and import

Needs M-7. APIs: POST, GET :i/students; GET, PATCH :i/students/:studentId; POST .../leave; POST :i/students/import; GET :i/students/import/:jobId.

[x] No previous student screen existed; the new list and profile use the student API model
[x] Search by name or admission number
[x] Form: admission number, name, birth date, gender, admission date, repeatable guardians, address
[x] Status is not editable; Mark left asks for date and reason and warns about enrollment withdrawal
[x] Import offers a template, checks CSV extension and 5 MB size, and explains the 5,000 row limit and date format
[x] Job ID stays in the URL; poll until finished, then show saved, skipped and failed rows
[x] Restricted users are handled through the backend's scoped list and detail responses
FA-7: enrollment and history

Needs M-8. APIs: POST, GET :i/classes/:classId/enrollments; PUT :i/classes/:classId/roll-numbers; POST :i/enrollments/:id/transfer and /withdraw; PATCH :i/enrollments/:id/electives; GET :i/students/unenrolled?academicYearId=&term=; GET :i/students/:studentId/enrollments; GET :i/students/:studentId/academic-years/:yearId (or current).

[x] Class Students tab: roll number, name, status
[x] Enroll dialog (needs enrollment:create and academic:viewAll) searches unenrolled students and keeps up to 200 selections across pages
[x] A rejected bulk request shows each student's reason and keeps the selection
[x] The student Mark left warning now says that active enrollments are withdrawn
[x] Roll numbers are edited together, checked for duplicates and saved once
[x] Transfer offers other classes of the same year and term, and notes electives are not carried
[x] Withdraw asks date and reason and warns about later enrollments
[x] Elective choices come only from that class
[x] Student page (needs enrollment:read and student:read) shows all enrollments; selecting a year shows class, class teacher, subjects, teachers, status and result, including closed years
FA-8: setup checklist

Needs M-9. API: GET :i/setup-status?academicYearId= with optional term.

[x] Steps in order: year, departments, subjects, teachers, classes, assignments, students, enrollments
[x] Counts, gap totals and links to the record to fix
[x] A capped gap list says how many more exist
[x] Action buttons appear only with permission
FA-9: promotion

Needs M-10. APIs: PUT :i/classes/:classId/results; POST :i/promotions/preview, /commit.

[x] Stepper: source class and targets, results, preview, confirm
[x] Save results without a target, so a final year can close
[x] Targets are limited to a later open year or a later term of the same year
[x] Bulk "promoted" with individual retained or graduated; promoted and retained need their target
[x] More than 200 students go in sequential batches with progress
[x] A failed batch shows what succeeded and can be retried
[x] Warn before leaving with unsaved choices
[x] Nothing activates the new year automatically; link to the years screen
Definition of done

A story is done only when all of these hold.

[ ] Every box in the story is ticked and verified
[ ] Screens handle loading, empty, error, forbidden, read-only and success states
[ ] Forms match backend validation and keep values after errors
[ ] Buttons are disabled while saving, so nothing is submitted twice
[ ] Lists use server pagination (at most 100 rows) with filters in the URL
[ ] Screens work by keyboard and at 360px and 1440px
[ ] Dark mode works if the app already has it
[ ] Component tests cover permissions and closed years
[ ] Typecheck, lint, tests and build pass
[ ] Existing screens still work

Final end-to-end test with the real backend

[ ] Principal goes from a new year to enrolled students
[ ] A teacher sees only assigned classes
[ ] Principal promotes into a draft year and activates it
[ ] The closed year opens read-only and shows the student's history
