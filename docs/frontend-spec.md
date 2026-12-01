Frontend Build Spec: School & College ERP
Dec 1, 2026 · @priyanshu

Design direction update — 01 Dec 2026
The user replaced the original MUI-only styling direction after reviewing the first UI. Use Tailwind CSS 4 utilities for the app shell and page layouts, with DM Sans and Manrope and the supplied lavender dashboard reference. Existing MUI components can remain for shared controls and the data grid where they are still in use; do not add another component kit. This update supersedes the original “No Tailwind” and Inter-only styling rules below.

Command to start your agent
Download this doc as Markdown, save it as docs/frontend-spec.md in your project, then paste this.
Read docs/frontend-spec.md completely, then read the backend code in backend/
(routes, validations, response shapes, email links). Do not change the backend.

Before writing code:
1. List every unclear point, and every place the backend differs from the spec.
2. Wait for my answers.

Then build one story at a time, in the spec's order, starting with F-1.
For each story:
- Follow the folder structure, component rules and design system exactly.
- Check current official docs for library APIs instead of guessing.
- Run typecheck, lint, tests and build, and show me the results.
- For screens, show screenshots at desktop and mobile width.
- Tick only what you verified, commit, and wait for me.
Agent instructions
Build the web app in frontend/ for the school and college ERP: one app for the super admin, principals and custom roles.
Purpose
Use
Build
Vite, React 19.2.7 or newer, TypeScript in strict mode, Node 22.22 or newer
Routing
React Router 8: package react-router, with RouterProvider from react-router/dom
UI
Material UI 9: @mui/material, @emotion/react, @emotion/styled; Tailwind CSS 4 for app shell and page layouts
Styling
Tailwind utilities for page layout and surfaces; use the MUI theme for existing MUI controls
Server data
TanStack Query 5
Tables
MUI X Data Grid, free MIT package @mui/x-data-grid
Forms and validation
React Hook Form with zod 4 and @hookform/resolvers
Icons and font
Lucide React for Tailwind screens, @mui/icons-material for existing MUI controls; DM Sans and Manrope
Tests
Vitest, React Testing Library, MSW, Playwright
Quality
ESLint, Prettier
• Do not install react-router-dom; React Router 8 removed it.
• No other UI kit, no Redux, no Axios.
• No paid MUI X Pro or Premium packages or features.
• Use Material UI 9 APIs. Deprecated props and system props were removed, so follow current docs, not older examples.
Code rules
• No any, no @ts-ignore, and no disabled lint rules without a written reason.
• One component per file. Split a file that passes about 150 lines or does two jobs.
• Components never call fetch. They use feature hooks, which use the API client.
• Keep server data in TanStack Query, filters and page numbers in the URL, and local UI state in the component.
• Add a shared component only when two features need it.
• No mock data in production code, placeholder pages, dead buttons or invented features.
• If an API is missing or unclear, stop and ask.
Folder structure and component rules
Organise by feature, so a new module such as fees is one new folder plus its routes.
frontend/
  src/
    main.tsx
    app/
      App.tsx
      providers/          AppProviders.tsx  queryClient.ts  SnackbarProvider.tsx
      router/             router.tsx  paths.ts  guards/
      layouts/            AuthLayout/  AppShellLayout/  InstitutionLayout/
    features/
      auth/
      account/
      dashboard/
      institutions/
        api/              institutions.api.ts  institutions.keys.ts
        hooks/            useInstitutions.ts  useCreateInstitution.ts
        components/       InstitutionTable/  InstitutionForm/
        pages/            InstitutionListPage.tsx  InstitutionDetailPage.tsx
        schemas/          institution.schema.ts
        types.ts
        index.ts          # public exports only
      roles/
      users/
    shared/
      api/                client.ts  ApiError.ts  types.ts
      auth/               session.ts  usePermissions.ts  Can.tsx
      components/         PageHeader/  DataTable/  EmptyState/ ...
      hooks/  lib/  config/
    theme/                index.ts  palette.ts  typography.ts  components.ts
    test/                 setup.ts  server.ts  handlers/
  e2e/
  .env.example  eslint.config.js
  tsconfig.json  vite.config.ts  package.json
• Imports go one way: app → features → shared. shared never imports a feature.
• A feature imports another only through its index.ts. Enforce both rules in ESLint.
• Use the @/ path alias. Name components in PascalCase and hooks useSomething.
• A component folder holds Name.tsx, Name.styles.ts if needed, and Name.test.tsx if it has logic.
• Pages compose components and hooks; business rules do not live in JSX.
• Lazy-load each route.
Shared components to build
Component
Job
PageHeader
Title, breadcrumbs, main action
DataTable
Columns, server pagination, loading, empty and error states
FilterBar
Search and filters synced to the URL
StatusBadge
One colour and label per status
ConfirmDialog
Confirms destructive actions, naming the record
EmptyState, ErrorState
Explain what happened and offer the next step
FormSection
Consistent form headings and spacing
Can
Shows children only with the required permission
Design system
The app is a daily work tool: calm, dense and consistent, not a marketing page.
Item
Rule
Theme
One createTheme with CSS variables enabled and CssBaseline; component defaults and overrides live in theme/
Colour
One deep blue primary, neutral greys; green, amber and red only for status
Type
Inter; body 14px, page title 22px; weights 400, 500 and 600; buttons without uppercase
Spacing and shape
Theme spacing (8px base); 6px radius; flat buttons and outlined surfaces instead of shadows
Layout
Left Drawer, top AppBar, content area; the drawer becomes temporary on mobile
Lists
Data Grid with server pagination (at most 100 rows) and row actions in a menu; no card grids for records
Forms
Single column up to 640px, outlined fields, errors under fields, one primary button
Short and long tasks
Dialog for up to 4 fields; full page for longer forms
Feedback
Skeletons while loading, Snackbar after a change, button loading state while saving
Text
Sentence case, specific verbs such as "Add institution", dates as 01 Dec 2026
Accessibility
Keyboard usable, visible focus, labelled icon buttons, WCAG AA contrast
Do not use: gradients, glass effects, emoji as icons, decorative animation, oversized hero text, fake charts or statistics, lorem ipsum, or raw colour values outside theme/.
Approval gate: after F-2, show the app shell and one table page with test data. Wait for approval before building feature screens.
Backend contract
The backend code is the source of truth. Confirm the points below against it before coding.
• Base path /api/v1. In development, Vite proxies /api to http://localhost:5000, so the refresh cookie stays same-origin.
• The dev server runs on port 5173, matching the backend APP_URL.
• Success is { data }, or { data, meta: { page, limit, total } } for lists. Some actions return 204.
• Errors are { error: { code, message, details } }. Convert them to one ApiError type.
• Lists accept page, limit (maximum 100) and q.
Session
• Keep the access token in memory only, never in localStorage or sessionStorage.
• The refresh token is an httpOnly cookie. On app load, call POST /auth/refresh, then GET /auth/me.
• On a 401 from a protected request, refresh once and retry once. If refresh fails, clear the query cache and go to login.
• Refresh tokens rotate, so allow only one refresh at a time, including across tabs (Web Locks API).
• Confirm the exact login, refresh and me response fields in the backend.
Access
• Decide menus, routes and buttons from permissions and role scope, not role names.
• The only special case is the principal: just the super admin may edit or replace one.
• Hiding a button is for usability; the backend still enforces access. Show a clear 403 page.
Screens and paths
Path
Screen
Access
/login, /forgot-password, /reset-password, /accept-invite
Sign-in screens
Public
/account
Profile and password
Logged in
/admin
Super admin home
Platform scope
/admin/institutions, /admin/institutions/new
List and add
Platform scope
/institutions/:institutionId
Institution overview and edit
institution:read
/institutions/:institutionId/users
Users
user:read
/institutions/:institutionId/roles
Roles
role:read
After login, platform users go to /admin; others go to their own institution. A super admin inside an institution sees a bar naming it, with a link back. Check email link paths against the backend.


Build in this order: F, I, R, U. Institutions come before roles here so every screen can be reached with real data.
F-1 Project setup
[x] Vite React TypeScript project with the folder structure, path alias and ESLint import rules
[x] Scripts: dev, build, typecheck, lint, test, e2e
[x] Environment values are validated at startup and listed in .env.example; no secrets in the frontend
[x] Material UI theme, query client, router and API proxy are configured
[x] A root error boundary and a 404 page work
F-2 App shell and shared components
As a user, I want a consistent layout so that every screen works the same way.
[x] Auth, app shell and institution layouts work at 360px and 1440px widths
[x] Navigation is built from one config with a permission per item
[x] All shared components exist, with tests for DataTable, FilterBar and Can
[ ] Design approval received
F-3 Sign in and sessions
As a user, I want to sign in and stay signed in so that I can work without interruption.
[ ] Login shows field errors, the wrong-credentials message and the rate limit message
[ ] Page reload restores the session without flashing the login screen
[ ] Expired access tokens refresh once, even with parallel requests
[ ] Logout clears the token and cached data, including in other open tabs
[ ] Route guards cover logged-out, logged-in and permission cases
[ ] Forgot password, reset password and accept invite handle success, invalid token and expired token
[ ] Passwords on invite accept are 10 to 72 characters; reset follows the backend rule
[ ] Account page updates name and phone and changes password
Epic I: institutions
I-1 Home and list
[ ] Super admin home shows total, active and suspended counts from list meta.total
[ ] List has search, type and status filters, and pagination, all kept in the URL
I-2 Add an institution
[ ] One page with institution and principal sections, validated like the backend
[ ] Duplicate code or email errors are shown clearly without losing typed values
[ ] Success opens the new institution and says the invite is being sent
I-3 View, edit and manage
[ ] Overview shows details and principal status; a principal sees it read-only
[ ] Edit never offers code or status
[ ] Suspend requires a reason; activate asks for confirmation
[ ] Delete appears only when suspended and asks the user to type the institution code
[ ] Resend invite appears only for an invited principal; replace principal explains that the old one loses access
Epic R: roles
R-1 List and view
[ ] List with search and pagination marks system and custom roles
[ ] Detail shows permissions and the user count
R-2 Create and edit
[ ] Permission picker is grouped by resource and uses only GET /permissions results
[ ] At least one permission is required
[ ] System roles, and roles with permissions the viewer lacks, are read-only
R-3 Delete
[ ] Confirmation names the role; ROLE_IN_USE explains that users must be moved first
Epic U: users
U-1 List and view
[ ] Search, role and status filters, and pagination, all kept in the URL
U-2 Create and edit
[ ] Role choices exclude principal and super admin, and disable roles beyond the viewer's permissions
[ ] Email is fixed after creation; users cannot change their own role
[ ] Changing a role warns that the user will be signed out
[ ] If the viewer lacks role:read, explain why a role cannot be chosen
U-3 Status, invite and delete
[ ] Activate, deactivate, resend invite and delete appear only when allowed for that status
[ ] Principal rows offer no edit, status or delete action here; the super admin manages them from the overview
[ ] Users cannot deactivate or delete themselves
[ ] Activating a user who has no password shows them as invited
Definition of done
[ ] Every screen handles loading, empty, error, forbidden and success states
[ ] Actions respect permissions, and forms show backend errors
[ ] Changes refresh the affected lists and details
[ ] Screens work with a keyboard and at 360px and 1440px widths
[ ] typecheck, lint, test and build pass with no warnings
[ ] README explains setup and how to add a new feature
Final end-to-end test (Playwright, real backend)
[ ] Super admin signs in and adds an institution
[ ] Principal accepts the invite, creates a role and adds a user with it
[ ] Principal cannot open another institution
[ ] Super admin suspends the institution, and the principal is signed out on the next request
The test reads invite links from the backend's development console email output.
Not in this phase: teachers, students, attendance, exams, fees and audit log screens, because the backend does not have them yet.
