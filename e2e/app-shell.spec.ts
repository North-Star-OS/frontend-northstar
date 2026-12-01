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
  await page.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByLabel("Record status")).toBeVisible();
});
