Backend Build Spec: Academic Module

Dec 1, 2026 · @priyanshu

Command to start your agent

Download this doc as Markdown, save it as docs/academic-backend-spec.md, then paste this.

text
Read docs/academic-backend-spec.md completely, then read the existing backend.
This spec replaces earlier academic design notes where they differ.
Backend only.

Before writing code, list conflicts with the current code and anything unclear.
Wait for my answers.

Then build one story at a time in order, starting with S-0.
For each story: follow the structure and CommonJS rules, write the tests,
run tests and lint, show me the results, tick only what you verified,
commit, and wait.
Agent instructions

Add the academic module to the existing multi-institution ERP backend: years, departments, subjects, teachers, classes, students, enrollments and promotion.

Stack: the existing one (Node.js, CommonJS, Express 5, Mongoose, Redis, BullMQ, zod). New packages only for CSV import: multer and csv-parse.
Structure: one file per action: route, controller, service, validation; one per query in repositories; models in models/.
Flow: route → validation → controller → service → repository → model. Only repositories query models.
Boundaries: use another module only through its index.js. Register routes in manifest.js.
No circular requires: earlier modules expose check lists (in core/helpers/guardRegistry.js); later modules register their checks at startup.
Build only what is listed. If something is unclear, stop and ask.

Order inside each action: model → repository → validation → service → controller → route → index and manifest → test.

Order	Story	Module
0	S-0 shared pieces	core, seeds
1	M-1	academicYears
2	M-2	departments
3	M-3	subjects
4	M-4	teachers
5	M-5	classes
6	M-6	classes (ClassSubject)
7	M-7	students
8	M-8	enrollments
9	M-9	setup
10	M-10	enrollments (promotion)
Shared contracts

Keep the existing response, error, pagination (page, limit up to 100, q) and strict validation formats. :i means /api/v1/institutions/:institutionId.

Models (all have institutionId and timestamps)

Model	Fields	Unique
AcademicYear	name, startDate, endDate, status (draft, active, closed), version	institutionId + name; institutionId where status is active
Department	name, code, hodTeacherId, status (active, inactive)	institutionId + code
Subject	code, name, type (theory, practical, language), departmentId, status (active, inactive)	institutionId + code
Teacher	userId, employeeNo, name, phone, departmentId, joiningDate, status (active, left), version	institutionId + employeeNo; userId
Class	academicYearId, name, section (default empty), term, level, departmentId, classTeacherId, coTeacherIds, capacity, activeCount, room, status (active, archived)	institutionId + academicYearId + name + section + term
ClassSubject	academicYearId, classId, subjectId, teacherIds, periodsPerWeek, isElective	institutionId + classId + subjectId
Student	admissionNo, name, dob, gender (male, female, other), admissionDate, guardians (name, relation, phone, email), address, status (active, alumni, left)	institutionId + admissionNo
Enrollment	academicYearId, term, classId, studentId, rollNo, electiveClassSubjectIds, status (active, transferred, withdrawn, completed), result (promoted, retained, graduated, null), joinedOn, leftOn, reason	partial indexes below

Also add academicVersion (number, default 0) to Institution.

Indexes

Enrollment unique: institutionId + studentId + academicYearId + term where status is active.
Enrollment unique: institutionId + classId + rollNo where status is active and rollNo exists. Omit rollNo when unset; never store null.
Also index Enrollment by class and status, and by student; Class by class teacher and year; ClassSubject by teacher and year.

Permissions

read, create, update, delete for academicYear, department, subject, teacher, student, class, enrollment.
Also academicYear:activate (activate and close), enrollment:promote and academic:viewAll.
Super admin and principal get all (principal for own institution only).
Teacher system role gets read on academicYear, subject, class, student, enrollment.
Without academic:viewAll, class, student and enrollment reads cover only classes where the user's teacher profile is class, co or subject teacher. No profile returns 403; an unassigned record returns 404. Those users get student admissionNo, name, gender, dob, status only.

Transactions and concurrency

Every multi-document change, and every guarded write, uses the transaction helper.
Year guard: assertYearWritable increments the year's version where status is draft or active. Missing year: 404. Closed: 409 YEAR_CLOSED. Closed years cannot be corrected.
Teacher guard: assigning a teacher increments each Teacher version where status is active; otherwise 409 TEACHER_NOT_ACTIVE.
A referenced ID from another institution returns 404.
Every create, update and delete writes an audit log inside the same transaction.
S-0: shared pieces
[ ] Permissions added to core/constants/permissions.js; custom role rules still apply
[ ] Seed adds permissions and updates existing system roles, then clears the permission cache
[ ] Transaction helper retries transient errors; guard registry exists
[ ] A migration script creates indexes; auto-indexing is off in production
[ ] Reusable tests exist for cross-institution access and parallel requests
M-1: academic years
Route	Permission
POST, GET :i/academic-years	academicYear:create, read
GET, PATCH, DELETE :i/academic-years/:yearId	academicYear:read, update, delete
POST :i/academic-years/:yearId/activate, /close	academicYear:activate
[ ] Body: name, startDate, endDate; end is after start; status starts draft
[ ] Create and date edits increment academicVersion first, then reject overlapping dates with 409 YEAR_OVERLAP
[ ] Edit changes name and dates only; closed years return 409
[ ] Delete works only on an empty draft year
[ ] Activate accepts only a draft year and closes the current active year in the same transaction
[ ] Close accepts only an active year; a closed year never reopens
[ ] Closing runs registered close checks, failing with 409 CLOSE_BLOCKED and details
[ ] Parallel activations leave exactly one active year
M-2: departments

Routes: POST, GET :i/departments; GET, PATCH, DELETE :i/departments/:departmentId, with matching department permissions.

[ ] Body: name, code (uppercased), status on update; hodTeacherId is added in M-4
[ ] Duplicate code returns 409
[ ] Delete is permanent, runs registered checks, and returns 409 IN_USE if referenced
[ ] Inactive departments cannot be newly referenced
M-3: subjects

Routes: the same pattern under :i/subjects, with subject permissions.

[ ] Body: code (uppercased), name, type, optional departmentId; status on update
[ ] List filters by type, department and status
[ ] Duplicate code returns 409; delete returns 409 IN_USE if referenced
[ ] Registers a department in-use check
M-4: teachers
Route	Permission
POST, GET :i/teachers	teacher:create, read
GET, PATCH :i/teachers/:teacherId	teacher:read, update
POST :i/teachers/:teacherId/leave	teacher:update
[ ] Body: name, email, phone, employeeNo, optional departmentId, joiningDate
[ ] User (teacher system role, invited) and Teacher are created in one transaction; invite is sent after commit
[ ] Existing role escalation rules apply; duplicate email or employee number returns 409
[ ] PATCH keeps User name and phone in sync; email and status cannot change
[ ] Invited teachers count as active and can be assigned
[ ] Users API refuses creating a teacher-role user (409 USE_TEACHER_MODULE)
[ ] Users API refuses role change and delete for users with a teacher profile; name or phone edits there, including own profile, are refused too
[ ] Leave runs registered assignment checks (409 TEACHER_ASSIGNED), then marks left, disables the user and ends sessions
[ ] A user with a left teacher profile cannot be reactivated
[ ] Add department head set and clear; it must be an active teacher, and a head cannot leave
[ ] A script lists existing teacher-role users without a profile; teachers register a department in-use check
M-5: classes
Route	Permission
POST, GET :i/classes	class:create, read
GET, PATCH, DELETE :i/classes/:classId	class:read, update, delete
POST :i/classes/copy	class:create
[ ] Body: academicYearId, name, section, term, level, capacity (at least 1), optional departmentId, classTeacherId, coTeacherIds, room
[ ] term is 0 for schools and 1 or more for colleges
[ ] List requires academicYearId; filters by term and department
[ ] PATCH can set status; academicYearId and term cannot change; archived classes accept no new enrollment
[ ] Writes use the year guard; teacher changes use the teacher guard
[ ] Copy takes fromYearId, toYearId; it skips existing classes, omits departed teachers and reports both
[ ] Delete removes the class and its subject assignments in one transaction
[ ] Registers checks: year delete, department delete, teacher leave (draft and active years)
M-6: subject assignments
Route	Permission
GET :i/classes/:classId/subjects	class:read
POST :i/classes/:classId/subjects, /subjects/copy	class:update
PATCH, DELETE :i/class-subjects/:id	class:update
[ ] Body: subjectId, teacherIds (may be empty), periodsPerWeek, isElective
[ ] Subject must be active; duplicate assignment returns 409
[ ] Year, institution and term fields come from the class, never the request (ClassSubject stores the year)
[ ] PATCH changes teachers, periods and elective flag
[ ] Copy takes fromClassId, skips existing subjects and omits departed teachers
[ ] Registers checks: subject delete and teacher leave
M-7: students
Route	Permission
POST, GET :i/students	student:create, read
GET, PATCH :i/students/:studentId	student:read, update
POST :i/students/:studentId/leave	student:update
POST :i/students/import; GET :i/students/import/:jobId	student:create
[ ] Required: admissionNo, name, dob, gender, admissionDate; guardians and address optional
[ ] Search by name or admission number; PATCH cannot change status
[ ] Starter students module data and routes are migrated to this model
[ ] Leave takes leftOn, reason and marks the student left (M-8 adds enrollment withdrawal)
[ ] Import: CSV up to 5 MB and 5,000 rows, processed by a BullMQ job
[ ] CSV columns: admissionNo,name,dob,gender,admissionDate,guardianName,guardianRelation,guardianPhone
[ ] Dates are YYYY-MM-DD; valid rows are saved, invalid rows reported, existing numbers skipped
[ ] Job status is visible only inside its institution; the upload is removed after processing
[ ] Error output escapes values that spreadsheets would treat as formulas
[ ] Until M-8, restricted teacher reads of students return 403
M-8: enrollments
Route	Permission
POST, GET :i/classes/:classId/enrollments	enrollment:create, read
PUT :i/classes/:classId/roll-numbers	enrollment:update
POST :i/enrollments/:id/transfer, /withdraw	enrollment:update
PATCH :i/enrollments/:id/electives	enrollment:update
GET :i/students/unenrolled?academicYearId=&term=	enrollment:read and academic:viewAll
GET :i/students/:studentId/enrollments	enrollment:read and student:read
GET :i/students/:studentId/academic-years/:yearId (or current)	enrollment:read and student:read
[ ] Bulk body: studentIds (1 to 200), optional joinedOn; all or nothing with per-student reasons
[ ] Students must be active; year guard applies; draft years allow enrollment
[ ] Capacity check and activeCount increment are one conditional update (409 CLASS_FULL)
[ ] activeCount always equals active enrollments; a reconciliation script repairs drift
[ ] Roll numbers are positive integers; swapping works by unsetting, then setting, in one transaction
[ ] Transfer takes toClassId, date, optional rollNo; same year and term, different class; old record becomes transferred, electives are not carried
[ ] Withdraw takes date, reason; it also withdraws that student's later-year or later-term enrollments
[ ] Student leave now withdraws all active enrollments in the same transaction
[ ] Electives must be elective assignments of that class
[ ] Register /students/unenrolled before /students/:studentId
[ ] Year details return student, year and an enrollments list with class, class teacher, compulsory and chosen subjects, and subject teachers
[ ] Registers checks: class delete (any enrollment ever), capacity below strength, year close
[ ] Year close is blocked while an active enrollment has no result; otherwise it completes them, sets activeCount to 0 and makes graduated students alumni
[ ] Parallel requests cannot exceed capacity or double-enroll
M-9: setup status

Route: GET :i/setup-status?academicYearId= with academic:viewAll.

[ ] Returns counts of departments, subjects, teachers, classes, students and enrollments
[ ] Returns gaps: classes without a class teacher, assignments without a teacher, active students without an active enrollment
[ ] Optional term narrows classes and enrollments
[ ] Gap lists are paginated or capped, with totals
M-10: promotion
Route	Permission
PUT :i/classes/:classId/results	enrollment:promote
POST :i/promotions/preview, /promotions/commit	enrollment:promote
[ ] Results takes items of enrollmentId and result; it creates no new enrollment, so the last year can close
[ ] Preview takes fromClassId, promoteToClassId, retainToClassId and changes nothing
[ ] Commit takes the same IDs and up to 200 students of enrollmentId, result
[ ] Targets are in a later draft or active year, or a later term of the same year
[ ] Promoted and retained students need the matching target; graduated students get none; leavers use withdraw
[ ] Each commit is one transaction with year guards and capacity checks
[ ] Repeating a commit changes nothing; a conflicting existing enrollment returns 409
[ ] A result cannot change once its next enrollment exists unless that enrollment is withdrawn (409 RESULT_LOCKED)
[ ] Next-year promotion keeps the old enrollment active until close
[ ] Same-year term promotion completes the old enrollment immediately and lowers its strength
[ ] Activating the next year succeeds only when every current active enrollment has a result
Definition of done

A story is done only when all of these hold.

[ ] Every box in the story is ticked and proven by a test
[ ] Services have unit tests; routes have integration tests with real MongoDB and Redis
[ ] Each route is tested for 401, 403, invalid input and another institution's ID
[ ] Transaction rollback and parallel cases are tested where rules need them
[ ] Lists are paginated and avoid one query per row
[ ] Tests and lint pass; no circular requires
[ ] API docs list the new routes, permissions and error codes

Final end-to-end test

[ ] Principal creates and activates a year, a subject, a teacher, a class and an assignment
[ ] Principal adds students, enrolls them and reads one student's year details
[ ] The teacher sees only assigned classes
[ ] Principal promotes the class into a draft year, activates it, and the old history remains