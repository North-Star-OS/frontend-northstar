import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

const institutionId = "65a000000000000000000001";

function mockInstitution(scope: "institution" | "platform", permissions: string[]) {
  return {
    id: "65a000000000000000000002",
    name: scope === "platform" ? "Priya Sharma" : "Priya Sharma",
    email: "priya@example.test",
    phone: null,
    status: "active",
    institutionId: scope === "platform" ? null : institutionId,
    institution: scope === "platform" ? null : { id: institutionId, name: "Northstar Academy", type: "college" as const },
    role: { id: "65a000000000000000000003", key: scope === "platform" ? "super_admin" : "principal", name: scope === "platform" ? "Super admin" : "Principal", scope },
    permissions,
  };
}

async function signInMockInstitution(page: Page, scope: "institution" | "platform", permissions: string[]) {
  await page.route("**/api/v1/auth/refresh", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ data: { accessToken: "playwright-access-token" } }),
  }));
  await page.route("**/api/v1/auth/me", (route) => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ data: mockInstitution(scope, permissions) }),
  }));
  await page.route(`**/api/v1/institutions/${institutionId}**`, (route) => {
    const url = new URL(route.request().url());
    const data = url.pathname.endsWith("/academic-years")
      ? [{ id: "year-active", institutionId, name: "2026–27", startDate: "2026-04-01", endDate: "2027-03-31", status: "active", version: 1, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }, { id: "year-draft", institutionId, name: "2027–28", startDate: "2027-04-01", endDate: "2028-03-31", status: "draft", version: 0, createdAt: "2026-10-01T00:00:00.000Z", updatedAt: "2026-10-01T00:00:00.000Z" }, { id: "year-closed", institutionId, name: "2025–26", startDate: "2025-04-01", endDate: "2026-03-31", status: "closed", version: 2, createdAt: "2025-01-01T00:00:00.000Z", updatedAt: "2026-03-31T00:00:00.000Z" }]
      : { id: institutionId, name: "Northstar Academy", code: "NORTHSTAR", type: "college", email: null, phone: null, status: "active", principal: { name: "Priya Sharma", email: "priya@example.test", status: "active" } };
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(url.pathname.endsWith("/academic-years") ? { data, meta: { page: 1, limit: 100, total: data.length } } : { data }) });
  });
}

async function unauthenticatedBackend(page: import("@playwright/test").Page) {
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "SESSION_EXPIRED", message: "Session expired" } }),
    }),
  );
}

test("logged-out users are sent to sign in before opening protected routes", async ({ page }) => {
  await unauthenticatedBackend(page);
  await page.goto("/admin/institutions");

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("sign-in validation and password recovery are available at mobile and desktop widths", async ({ page }) => {
  await unauthenticatedBackend(page);

  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/login");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Enter a valid email address", { exact: true })).toBeVisible();
    await expect(page.getByText("Enter your password", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Forgot password?" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }

  await page.getByRole("link", { name: "Forgot password?" }).click();
  await expect(page.getByRole("heading", { name: "Reset your password" })).toBeVisible();
});

test("unknown protected paths still require a session", async ({ page }) => {
  await unauthenticatedBackend(page);
  await page.goto("/missing-page");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
});

test("academic context is polished and responsive at phone and desktop widths", async ({ page }, testInfo) => {
  await signInMockInstitution(page, "institution", ["institution:read", "academicYear:read", "institution:update", "institution:status"]);
  for (const viewport of [
    { width: 360, height: 900, name: "360px" },
    { width: 1440, height: 960, name: "1440px" },
  ]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`/institutions/${institutionId}?year=year-closed&term=3`);
    await expect(page.getByRole("heading", { name: "Northstar Academy" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Academic year" })).toHaveValue("year-closed");
    await expect(page.getByText("closed", { exact: true })).toBeVisible();
    await expect(page.getByRole("spinbutton", { name: "Academic term" })).toHaveValue("3");
    await expect(page.getByRole("status", { name: "2025–26 read-only notice" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`fa0-academic-context-${viewport.name}.png`), fullPage: true });
  }
});

test("platform viewers get institution type from the existing institution endpoint", async ({ page }) => {
  await signInMockInstitution(page, "platform", ["institution:read", "academicYear:read"]);
  await page.goto(`/institutions/${institutionId}`);
  await expect(page.getByRole("heading", { name: "Northstar Academy" })).toBeVisible();
  await expect(page.getByRole("spinbutton", { name: "Academic term" })).toBeVisible();
});

test("users without academic-year permission see no academic selector and make no year request", async ({ page }) => {
  let academicYearRequests = 0;
  await signInMockInstitution(page, "institution", ["institution:read"]);
  await page.route(`**/api/v1/institutions/${institutionId}/academic-years**`, (route) => {
    academicYearRequests += 1;
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [], meta: { page: 1, limit: 100, total: 0 } }) });
  });
  await page.goto(`/institutions/${institutionId}`);
  await expect(page.getByRole("heading", { name: "Northstar Academy" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Academic context" })).toHaveCount(0);
  expect(academicYearRequests).toBe(0);
});

test("academic years list is responsive and lifecycle actions show the required warnings", async ({ page }, testInfo) => {
  await signInMockInstitution(page, "institution", ["institution:read", "academicYear:read", "academicYear:create", "academicYear:update", "academicYear:delete", "academicYear:activate"]);
  for (const viewport of [
    { width: 360, height: 900, name: "360px" },
    { width: 1440, height: 960, name: "1440px" },
  ]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`/institutions/${institutionId}/academic-years`);
    await expect(page.getByRole("heading", { name: "Academic years" })).toBeVisible();
    await expect(page.getByRole("row", { name: /2026–27/ })).toBeVisible();
    await expect(page.getByRole("row", { name: /2027–28/ })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`fa1-academic-years-${viewport.name}.png`), fullPage: true });
  }
  await page.getByRole("button", { name: "Activate" }).click();
  await expect(page.getByRole("dialog")).toContainText("permanently closes the current active year");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("textbox", { name: /Type 2026–27 to confirm/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Close year" })).toBeDisabled();
  await page.getByRole("textbox", { name: /Type 2026–27 to confirm/ }).fill("2026–27");
  await expect(page.getByRole("button", { name: "Close year" })).toBeEnabled();
});

test("subject catalogue keeps filters in the URL and preserves a failed create at phone and desktop widths", async ({ page }, testInfo) => {
  await signInMockInstitution(page, "institution", ["institution:read", "subject:read", "subject:create", "subject:update", "subject:delete", "department:read", "department:create", "department:update"]);
  const subjects = [
    { id: "sub-1", institutionId, code: "MATH", name: "Mathematics", type: "theory", departmentId: "dep-1", status: "active", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  ];
  await page.route(`**/api/v1/institutions/${institutionId}/subjects**`, (route) => {
    if (route.request().method() === "POST") return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: { code: "DUPLICATE_CODE", message: "Subject code is already in use", details: {} } }) });
    const url = new URL(route.request().url());
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: subjects, meta: { page: Number(url.searchParams.get("page") ?? 1), limit: Number(url.searchParams.get("limit") ?? 20), total: subjects.length } }) });
  });
  await page.route(`**/api/v1/institutions/${institutionId}/departments**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: "dep-1", institutionId, code: "SCI", name: "Science", status: "active", hodTeacherId: null, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }], meta: { page: 1, limit: 100, total: 1 } }) }));
  for (const viewport of [{ width: 360, height: 900, name: "360px" }, { width: 1440, height: 960, name: "1440px" }]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`/institutions/${institutionId}/subjects?status=active&type=theory`);
    await expect(page.getByRole("heading", { name: "Subjects" })).toBeVisible();
    await expect(page.getByText("Mathematics")).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Filter by status" })).toHaveValue("active");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`fa2-subjects-${viewport.name}.png`), fullPage: true });
  }
  await page.getByRole("button", { name: "Add subject" }).first().click();
  await expect(page.getByRole("dialog", { name: "Add subject" })).toBeVisible();
  await expect(page.getByLabel("Record status")).toHaveCount(0);
  await page.getByLabel("Name").fill("Advanced Mathematics");
  await page.getByLabel("Code").fill("dup");
  await page.getByRole("button", { name: "Add subject", exact: true }).last().click();
  await expect(page.getByRole("alert")).toContainText("already in use");
  await expect(page.getByLabel("Name")).toHaveValue("Advanced Mathematics");
  await expect(page.getByLabel("Code")).toHaveValue("DUP");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.goto(`/institutions/${institutionId}/departments`);
  await expect(page.getByRole("heading", { name: "Departments" })).toBeVisible();
  await expect(page.getByText("Science")).toBeVisible();
  await page.getByRole("button", { name: "Add department" }).first().click();
  await expect(page.getByRole("dialog", { name: "Add department" })).toBeVisible();
  await expect(page.getByLabel("Record status")).toHaveCount(0);
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByLabel("Record status")).toBeVisible();
});

test("teacher screens show assignments availability and retain form values after backend errors", async ({ page }, testInfo) => {
  await signInMockInstitution(page, "institution", ["institution:read", "teacher:read", "teacher:create", "teacher:update", "department:read", "department:update"]);
  const teacher = { id: "teacher-1", institutionId, userId: "user-teacher-1", name: "Aarav Mehta", email: "aarav@example.test", userStatus: "invited", phone: null, employeeNo: "EMP-041", departmentId: null, joiningDate: "2026-06-01T00:00:00.000Z", status: "active", createdAt: "2026-06-01T00:00:00.000Z", updatedAt: "2026-06-01T00:00:00.000Z" };
  let headTeacherId: string | null = null;
  const department = () => ({ id: "dep-1", institutionId, code: "SCI", name: "Science", status: "active", hodTeacherId: headTeacherId, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" });
  await page.route(`**/api/v1/institutions/${institutionId}/teachers**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/leave")) return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: { code: "TEACHER_ASSIGNED", message: "Teacher has current academic assignments", details: { blockers: [{ code: "CLASS_ASSIGNMENTS", message: "Class assignments", count: 2 }] } } }) });
    if (route.request().method() === "POST") return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: { code: "DUPLICATE_EMAIL", message: "Email is already in use", details: {} } }) });
    const data = url.pathname.endsWith("/teacher-1") ? teacher : [teacher];
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(url.pathname.endsWith("/teacher-1") ? { data } : { data, meta: { page: 1, limit: 20, total: 1 } }) });
  });
  await page.route(`**/api/v1/institutions/${institutionId}/departments**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/head") && route.request().method() === "PATCH") {
      headTeacherId = (route.request().postDataJSON() as { teacherId: string | null }).teacherId;
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: department() }) });
    }
    if (route.request().method() === "PATCH" || url.pathname.endsWith("/dep-1")) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: department() }) });
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [department()], meta: { page: 1, limit: 100, total: 1 } }) });
  });
  for (const viewport of [{ width: 360, height: 900, name: "360px" }, { width: 1440, height: 960, name: "1440px" }]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`/institutions/${institutionId}/teachers`);
    await expect(page.getByRole("heading", { name: "Teachers" })).toBeVisible();
    await expect(page.getByText("Aarav Mehta")).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`fa3-teachers-${viewport.name}.png`), fullPage: true });
  }
  await page.goto(`/institutions/${institutionId}/teachers/teacher-1`);
  await expect(page.getByText(/does not provide a teacher assignments list yet/)).toBeVisible();
  await page.getByRole("button", { name: "Mark left" }).click();
  await page.getByRole("button", { name: "Mark left" }).last().click();
  await expect(page.getByRole("alert")).toContainText("Class assignments (2)");
  await page.goto(`/institutions/${institutionId}/teachers/new`);
  await page.getByLabel("Full name").fill("New Teacher");
  await page.getByLabel("Email address").fill("existing@example.test");
  await page.getByLabel("Employee number").fill("EMP-999");
  await page.getByLabel("Joining date").fill("2026-12-01");
  await page.getByRole("button", { name: "Add teacher" }).click();
  await expect(page.getByRole("alert")).toContainText("already has an account");
  await expect(page.getByLabel("Full name")).toHaveValue("New Teacher");
  await expect(page.getByLabel("Employee number")).toHaveValue("EMP-999");
  await page.goto(`/institutions/${institutionId}/departments`);
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Department head")).toBeVisible();
  await page.getByLabel("Department head").selectOption("teacher-1");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(() => headTeacherId).toBe("teacher-1");
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Department head").selectOption("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(() => headTeacherId).toBeNull();
});

test("class list sends year and term filters and supports create, archive and copy reports", async ({ page }, testInfo) => {
  await signInMockInstitution(page, "institution", ["institution:read", "academicYear:read", "academicYear:create", "class:read", "class:create", "class:update", "class:delete", "teacher:read", "department:read"]);
  const yearId = "65a000000000000000000101";
  const draftYearId = "65a000000000000000000102";
  const teacherId = "65a000000000000000000201";
  const departmentId = "65a000000000000000000301";
  const yearRows = [
    { id: yearId, institutionId, name: "2026–27", startDate: "2026-04-01", endDate: "2027-03-31", status: "active", version: 1, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
    { id: draftYearId, institutionId, name: "2027–28", startDate: "2027-04-01", endDate: "2028-03-31", status: "draft", version: 0, createdAt: "2026-10-01T00:00:00.000Z", updatedAt: "2026-10-01T00:00:00.000Z" },
  ];
  const classes = [{ id: "65a000000000000000000401", institutionId, academicYearId: yearId, name: "Grade 8", section: "A", term: 2, level: "Middle", departmentId, classTeacherId: teacherId, coTeacherIds: [], capacity: 35, activeCount: 31, room: "B-12", status: "active", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }];
  let lastListQuery = "";
  let lastCreateBody: Record<string, unknown> | null = null;
  let copyBody: Record<string, unknown> | null = null;
  await page.route(`**/api/v1/institutions/${institutionId}/academic-years**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: yearRows, meta: { page: 1, limit: 100, total: yearRows.length } }) }));
  await page.route(`**/api/v1/institutions/${institutionId}/classes**`, async (route) => {
    const url = new URL(route.request().url());
    const method = route.request().method();
    if (url.pathname.endsWith("/copy") && method === "POST") {
      copyBody = route.request().postDataJSON() as Record<string, unknown>;
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ data: { created: [], skipped: [{ classId: classes[0]!.id, name: "Grade 8", section: "A", term: 2 }], omittedTeachers: [{ classId: classes[0]!.id, teacherId, assignment: "classTeacher" }] } }) });
    }
    if (url.pathname.endsWith("/classes") && method === "POST") {
      lastCreateBody = route.request().postDataJSON() as Record<string, unknown>;
      const created = { ...classes[0]!, ...lastCreateBody, id: "65a000000000000000000402", activeCount: 0, status: "active" };
      classes.push(created as typeof classes[number]);
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ data: created }) });
    }
    const target = classes.find((item) => url.pathname.endsWith(`/${item.id}`));
    if (target && method === "PATCH") {
      Object.assign(target, route.request().postDataJSON());
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: target }) });
    }
    if (target && method === "GET") return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: target }) });
    if (method === "DELETE") return route.fulfill({ status: 204 });
    lastListQuery = url.search;
    const matching = classes.filter((item) => item.academicYearId === url.searchParams.get("academicYearId") && item.term === Number(url.searchParams.get("term")));
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: matching, meta: { page: Number(url.searchParams.get("page") ?? 1), limit: Number(url.searchParams.get("limit") ?? 20), total: matching.length } }) });
  });
  await page.route(`**/api/v1/institutions/${institutionId}/teachers**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: teacherId, institutionId, userId: "65a000000000000000000202", name: "Isha Kapoor", email: "isha@example.test", userStatus: "active", phone: null, employeeNo: "EMP-2", departmentId, joiningDate: "2020-04-01T00:00:00.000Z", status: "active", createdAt: "2020-01-01T00:00:00.000Z", updatedAt: "2020-01-01T00:00:00.000Z" }], meta: { page: 1, limit: 100, total: 1 } }) }));
  await page.route(`**/api/v1/institutions/${institutionId}/departments**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: departmentId, institutionId, name: "Science", code: "SCI", status: "active", hodTeacherId: null, createdAt: "2020-01-01T00:00:00.000Z", updatedAt: "2020-01-01T00:00:00.000Z" }], meta: { page: 1, limit: 100, total: 1 } }) }));
  for (const viewport of [{ width: 360, height: 900, name: "360px" }, { width: 1440, height: 960, name: "1440px" }]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`/institutions/${institutionId}/classes?year=${yearId}&term=2`);
    await expect(page.getByRole("heading", { name: "Classes" })).toBeVisible();
    await expect(page.getByText("Grade 8 · A")).toBeVisible();
    await expect.poll(() => lastListQuery).toContain(`academicYearId=${yearId}`);
    await expect.poll(() => lastListQuery).toContain("term=2");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`fa4-classes-${viewport.name}.png`), fullPage: true });
  }
  await page.getByRole("button", { name: "Add class" }).first().click();
  await page.getByLabel("Class name").fill("Grade 9");
  await page.getByLabel("Section").fill("B");
  await page.getByLabel("Level").fill("Secondary");
  await page.getByLabel("Capacity").fill("28");
  await page.getByLabel("Class teacher").selectOption(teacherId);
  await page.getByLabel("Class department").selectOption(departmentId);
  await page.getByLabel("Class term").fill("3");
  await page.getByRole("button", { name: "Add class", exact: true }).last().click();
  await expect.poll(() => lastCreateBody).toMatchObject({ academicYearId: yearId, term: 3, name: "Grade 9", section: "B", capacity: 28, classTeacherId: teacherId, departmentId });
  await expect(page.getByText("Class created.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Archive" }).click();
  await expect(page.getByRole("dialog", { name: "Archive class?" })).toBeVisible();
  await page.getByRole("button", { name: "Archive class", exact: true }).click();
  await expect(page.getByText("Grade 9 archived.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Copy classes" }).click();
  await page.getByLabel("Source year").selectOption(yearId);
  await page.getByLabel("Target year").selectOption(draftYearId);
  await page.getByRole("button", { name: "Copy classes", exact: true }).last().click();
  await expect(page.getByRole("status")).toContainText("skipped 1 duplicates");
  await expect(page.getByRole("status")).toContainText("Omitted inactive teacher");
  expect(copyBody).toEqual({ fromYearId: yearId, toYearId: draftYearId });
});

test("class subjects tab supports editable assignments, missing teachers and copy reports", async ({ page }, testInfo) => {
  await signInMockInstitution(page, "institution", ["institution:read", "academicYear:read", "class:read", "class:update", "subject:read", "subject:create", "teacher:read"]);
  const yearId = "65a000000000000000000501";
  const classId = "65a000000000000000000502";
  const sourceClassId = "65a000000000000000000503";
  const assignmentId = "65a000000000000000000504";
  const subjectId = "65a000000000000000000505";
  const newSubjectId = "65a000000000000000000506";
  const teacherId = "65a000000000000000000507";
  const studentTeacher = { id: teacherId, name: "Aarav Mehta", employeeNo: "EMP-21", status: "active", email: "aarav@example.test" };
  const initialAssignment = { id: assignmentId, institutionId, academicYearId: yearId, classId, subject: { id: subjectId, code: "BIO", name: "Biology", type: "theory" }, teacherIds: [studentTeacher], periodsPerWeek: 5, isElective: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };
  const assignments = [initialAssignment];
  let assignmentCreateBody: Record<string, unknown> | null = null;
  let assignmentUpdateBody: Record<string, unknown> | null = null;
  let assignmentCopyBody: Record<string, unknown> | null = null;
  await page.route(`**/api/v1/institutions/${institutionId}/academic-years**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: yearId, institutionId, name: "2026–27", startDate: "2026-04-01", endDate: "2027-03-31", status: "active", version: 1, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }], meta: { page: 1, limit: 100, total: 1 } }) }));
  await page.route(`**/api/v1/institutions/${institutionId}/classes**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith(`/${classId}`)) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: { id: classId, institutionId, academicYearId: yearId, name: "Grade 9", section: "A", term: 2, level: "Secondary", departmentId: null, classTeacherId: null, coTeacherIds: [], capacity: 30, activeCount: 18, room: "B-1", status: "active", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" } }) });
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: sourceClassId, institutionId, academicYearId: yearId, name: "Grade 8", section: "B", term: 2, level: "Secondary", departmentId: null, classTeacherId: null, coTeacherIds: [], capacity: 30, activeCount: 20, room: null, status: "active", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }], meta: { page: 1, limit: 100, total: 1 } }) });
  });
  await page.route(`**/api/v1/institutions/${institutionId}/class-subjects/**`, (route) => {
    const url = new URL(route.request().url());
    if (route.request().method() === "PATCH") {
      assignmentUpdateBody = route.request().postDataJSON() as Record<string, unknown>;
      Object.assign(assignments[0]!, assignmentUpdateBody);
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: assignments[0] }) });
    }
    if (route.request().method() === "DELETE") {
      const assignmentIndex = assignments.findIndex((item) => url.pathname.endsWith(item.id));
      if (assignmentIndex >= 0) assignments.splice(assignmentIndex, 1);
      return route.fulfill({ status: 204 });
    }
    return route.fallback();
  });
  await page.route(`**/api/v1/institutions/${institutionId}/classes/${classId}/subjects**`, (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/copy") && route.request().method() === "POST") {
      assignmentCopyBody = route.request().postDataJSON() as Record<string, unknown>;
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ data: { created: [], skipped: [{ classSubjectId: assignmentId, subjectId }], omittedTeachers: [{ classSubjectId: assignmentId, teacherId }] } }) });
    }
    if (route.request().method() === "POST") {
      assignmentCreateBody = route.request().postDataJSON() as Record<string, unknown>;
      const created = { ...initialAssignment, id: "65a000000000000000000508", subject: { id: newSubjectId, code: "PHY", name: "Physics", type: "theory" }, teacherIds: assignmentCreateBody.teacherIds as string[], periodsPerWeek: assignmentCreateBody.periodsPerWeek as number, isElective: assignmentCreateBody.isElective as boolean };
      assignments.push(created);
      return route.fulfill({ status: 201, contentType: "application/json", body: JSON.stringify({ data: created }) });
    }
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: assignments }) });
  });
  await page.route(`**/api/v1/institutions/${institutionId}/classes/${sourceClassId}/subjects**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [initialAssignment] }) }));
  await page.route(`**/api/v1/institutions/${institutionId}/subjects**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: newSubjectId, institutionId, code: "PHY", name: "Physics", type: "theory", departmentId: null, status: "active", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" }], meta: { page: 1, limit: 20, total: 1 } }) }));
  await page.route(`**/api/v1/institutions/${institutionId}/teachers**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: [{ id: teacherId, institutionId, userId: "65a000000000000000000509", name: "Aarav Mehta", email: "aarav@example.test", userStatus: "active", phone: null, employeeNo: "EMP-21", departmentId: null, joiningDate: "2022-04-01T00:00:00.000Z", status: "active", createdAt: "2022-01-01T00:00:00.000Z", updatedAt: "2022-01-01T00:00:00.000Z" }], meta: { page: 1, limit: 20, total: 1 } }) }));
  for (const viewport of [{ width: 360, height: 900, name: "360px" }, { width: 1440, height: 960, name: "1440px" }]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`/institutions/${institutionId}/classes/${classId}?year=${yearId}&term=2&tab=subjects`);
    await expect(page.getByRole("tab", { name: "Subjects" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Biology")).toBeVisible();
    await expect(page.getByText("Aarav Mehta")).toBeVisible();
    await expect(page.getByText("Elective", { exact: true })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`fa5-class-subjects-${viewport.name}.png`), fullPage: true });
  }
  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Edit subject assignment" })).toBeVisible();
  await expect(page.getByLabel("Search active subjects")).toHaveCount(0);
  await page.getByLabel("Periods per week").fill("6");
  await page.getByLabel("This is an elective subject").uncheck();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect.poll(() => assignmentUpdateBody).toMatchObject({ periodsPerWeek: 6, isElective: false });
  expect(assignmentUpdateBody).not.toHaveProperty("subjectId");
  await page.getByRole("button", { name: "Add subject" }).click();
  await page.getByRole("combobox", { name: "Search active subjects" }).fill("Physics");
  await page.getByRole("option", { name: /Physics · PHY/ }).click();
  await page.getByLabel("Periods per week").fill("4");
  await page.getByRole("button", { name: "Assign subject" }).click();
  await expect.poll(() => assignmentCreateBody).toMatchObject({ subjectId: newSubjectId, teacherIds: [], periodsPerWeek: 4, isElective: false });
  await expect(page.getByText("Missing teacher")).toBeVisible();
  await page.getByRole("button", { name: "Copy assignments" }).click();
  await page.getByLabel("Source class").selectOption(sourceClassId);
  await page.getByRole("button", { name: "Copy assignments", exact: true }).last().click();
  await expect(page.getByRole("dialog", { name: "Copy subject assignments" }).getByRole("status")).toContainText("skipped 1 existing subjects");
  await expect(page.getByRole("dialog", { name: "Copy subject assignments" }).getByRole("status")).toContainText("Omitted Teacher · 000507");
  expect(assignmentCopyBody).toEqual({ fromClassId: sourceClassId });
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: "Remove Biology" }).click();
  await expect(page.getByRole("dialog", { name: "Remove subject assignment?" })).toBeVisible();
  await page.getByRole("button", { name: "Remove assignment" }).click();
  await expect(page.getByText("Subject assignment removed.")).toBeVisible();
});

test("student records support search, duplicate feedback, leave and responsive layout", async ({ page }, testInfo) => {
  await signInMockInstitution(page, "institution", ["institution:read", "student:read", "student:create", "student:update"]);
  const rows = [{ id: "65a000000000000000000601", institutionId, admissionNo: "STU-2026-0142", name: "Aarav Mehta", dob: "2015-03-04", gender: "male", admissionDate: "2026-04-01", guardians: [], status: "active" }];
  let sentCreate: Record<string, unknown> | undefined; let sentLeave: Record<string, unknown> | undefined; let listQuery = "";
  await page.route(`**/api/v1/institutions/${institutionId}/students**`, async (route) => {
    const url = new URL(route.request().url()); const method = route.request().method();
    if (url.pathname.endsWith("/leave")) { sentLeave = route.request().postDataJSON() as Record<string, unknown>; rows[0]!.status = "left"; return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: rows[0] }) }); }
    if (method === "POST") { sentCreate = route.request().postDataJSON() as Record<string, unknown>; return route.fulfill({ status: 409, contentType: "application/json", body: JSON.stringify({ error: { code: "DUPLICATE_ADMISSION_NO", message: "Admission number is already in use" } }) }); }
    listQuery = url.search; return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ data: rows, meta: { page: Number(url.searchParams.get("page") || 1), limit: Number(url.searchParams.get("limit") || 20), total: rows.length } }) });
  });
  for (const viewport of [{ width: 360, height: 900, name: "360px" }, { width: 1440, height: 960, name: "1440px" }]) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto(`/institutions/${institutionId}/students?q=Aarav`);
    await expect(page.getByRole("heading", { name: "Students" })).toBeVisible();
    await expect(page.getByText("Aarav Mehta")).toBeVisible();
    await expect.poll(() => listQuery).toContain("q=Aarav");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`fa6-students-${viewport.name}.png`), fullPage: true });
  }
  await page.getByRole("button", { name: "Add student" }).first().click();
  await page.getByLabel("Admission number").fill("stu-2026-0142"); await page.getByLabel("Full name").fill("New Student");
  await page.getByLabel("Date of birth").fill("2014-01-10"); await page.getByLabel("Gender").selectOption("female");
  await page.getByRole("button", { name: "Create student" }).click();
  await expect(page.getByRole("alert")).toContainText("already in use");
  expect(sentCreate).toMatchObject({ admissionNo: "STU-2026-0142", name: "New Student", gender: "female" });
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Mark left" }).click();
  await page.getByLabel("Reason").fill("Moved to another city");
  await page.getByRole("button", { name: "Mark as left" }).click();
  expect(sentLeave).toMatchObject({ reason: "Moved to another city" });
});
