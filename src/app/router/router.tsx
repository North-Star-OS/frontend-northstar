import {
  createBrowserRouter,
  Navigate,
  Outlet,
  type RouteObject,
} from "react-router";
import { lazy, Suspense } from "react";
import { AppShellLayout } from "@/app/layouts";
import {
  RequireAuth,
  PublicOnly,
  PlatformOnly,
  InstitutionScope,
  RequirePermission,
  RouteLoading,
} from "./guards";
import { useAuth } from "@/shared/auth/AuthContext";
import { NotFoundPage } from "./NotFoundPage";

const LoginPage = lazy(() =>
  import("@/features/auth/pages/LoginPage").then((m) => ({
    default: m.LoginPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import("@/features/auth/pages/ForgotPasswordPage").then((m) => ({
    default: m.ForgotPasswordPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import("@/features/auth/pages/ResetPasswordPage").then((m) => ({
    default: m.ResetPasswordPage,
  })),
);
const AcceptInvitePage = lazy(() =>
  import("@/features/auth/pages/AcceptInvitePage").then((m) => ({
    default: m.AcceptInvitePage,
  })),
);
const AccountPage = lazy(() =>
  import("@/features/auth/pages/AccountPage").then((m) => ({
    default: m.AccountPage,
  })),
);
const DashboardPage = lazy(() =>
  import("@/features/dashboard/pages/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const InstitutionListPage = lazy(() =>
  import("@/features/institutions/pages/InstitutionListPage").then((m) => ({
    default: m.InstitutionListPage,
  })),
);
const CreateInstitutionPage = lazy(() =>
  import("@/features/institutions/pages/CreateInstitutionPage").then((m) => ({
    default: m.CreateInstitutionPage,
  })),
);
const EditInstitutionPage = lazy(() =>
  import("@/features/institutions/pages/EditInstitutionPage").then((m) => ({
    default: m.EditInstitutionPage,
  })),
);
const InstitutionOverviewPage = lazy(() =>
  import("@/features/institutions/pages/InstitutionOverviewPage").then((m) => ({
    default: m.InstitutionOverviewPage,
  })),
);
const RoleListPage = lazy(() =>
  import("@/features/roles/pages/RoleListPage").then((m) => ({
    default: m.RoleListPage,
  })),
);
const RoleDetailPage = lazy(() =>
  import("@/features/roles/pages/RoleDetailPage").then((m) => ({
    default: m.RoleDetailPage,
  })),
);
const RoleFormPage = lazy(() =>
  import("@/features/roles/pages/RoleFormPage").then((m) => ({
    default: m.RoleFormPage,
  })),
);
const UserListPage = lazy(() =>
  import("@/features/users/pages/UserListPage").then((m) => ({
    default: m.UserListPage,
  })),
);
const UserDetailPage = lazy(() =>
  import("@/features/users/pages/UserDetailPage").then((m) => ({
    default: m.UserDetailPage,
  })),
);
const UserFormPage = lazy(() =>
  import("@/features/users/pages/UserFormPage").then((m) => ({
    default: m.UserFormPage,
  })),
);
const AcademicYearsPage = lazy(() =>
  import("@/features/academic-years").then((m) => ({
    default: m.AcademicYearsPage,
  })),
);
const ClassProgressionPage = lazy(() =>
  import("@/features/academic-years/pages/ClassProgressionPage").then((m) => ({
    default: m.ClassProgressionPage,
  })),
);
const CatalogPage = lazy(() =>
  import("@/features/catalog").then((m) => ({ default: m.CatalogPage })),
);
const TeacherListPage = lazy(() =>
  import("@/features/teachers").then((m) => ({ default: m.TeacherListPage })),
);
const TeacherDetailPage = lazy(() =>
  import("@/features/teachers").then((m) => ({ default: m.TeacherDetailPage })),
);
const TeacherFormPage = lazy(() =>
  import("@/features/teachers").then((m) => ({ default: m.TeacherFormPage })),
);
const ClassListPage = lazy(() =>
  import("@/features/classes").then((m) => ({ default: m.ClassListPage })),
);
const ClassDetailPage = lazy(() =>
  import("@/features/classes/pages/ClassDetailPage").then((m) => ({
    default: m.ClassDetailPage,
  })),
);
const TeachingAssignmentsPage = lazy(() =>
  import("@/features/teaching-assignments").then((m) => ({
    default: m.TeachingAssignmentsPage,
  })),
);
const StudentListPage = lazy(() =>
  import("@/features/students").then((m) => ({ default: m.StudentListPage })),
);
const StudentDetailPage = lazy(() =>
  import("@/features/students").then((m) => ({ default: m.StudentDetailPage })),
);
const SetupStatusPage = lazy(() =>
  import("@/features/setup-status").then((m) => ({
    default: m.SetupStatusPage,
  })),
);
const AttendancePage = lazy(() =>
  import("@/features/attendance").then((m) => ({ default: m.AttendancePage })),
);
const LeaveRequestsPage = lazy(() =>
  import("@/features/attendance").then((m) => ({
    default: m.LeaveRequestsPage,
  })),
);
const PromotionPage = lazy(() =>
  import("@/features/enrollments").then((m) => ({ default: m.PromotionPage })),
);

function Screen({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<RouteLoading />}>{children}</Suspense>;
}
function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <RouteLoading />;
  return (
    <Navigate
      replace
      to={
        user.role.scope === "platform"
          ? "/admin"
          : `/institutions/${user.institutionId}`
      }
    />
  );
}

const routes: RouteObject[] = [
  {
    path: "/login",
    element: (
      <PublicOnly>
        <Screen>
          <LoginPage />
        </Screen>
      </PublicOnly>
    ),
  },
  {
    path: "/forgot-password",
    element: (
      <Screen>
        <ForgotPasswordPage />
      </Screen>
    ),
  },
  {
    path: "/reset-password",
    element: (
      <Screen>
        <ResetPasswordPage />
      </Screen>
    ),
  },
  {
    path: "/accept-invite",
    element: (
      <Screen>
        <AcceptInvitePage />
      </Screen>
    ),
  },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AppShellLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <HomeRedirect /> },
      {
        path: "account",
        element: (
          <Screen>
            <AccountPage />
          </Screen>
        ),
      },
      {
        path: "institutions/:institutionId/academic-years",
        element: (
          <InstitutionScope>
            <RequirePermission permission="academicYear:read">
              <Screen>
                <AcademicYearsPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/class-progression",
        element: (
          <InstitutionScope>
            <RequirePermission permission="academicYear:read">
              <Screen>
                <ClassProgressionPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/departments",
        element: (
          <InstitutionScope>
            <RequirePermission permission="department:read">
              <Screen>
                <CatalogPage kind="departments" />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/subjects",
        element: (
          <InstitutionScope>
            <RequirePermission permission="subject:read">
              <Screen>
                <CatalogPage kind="subjects" />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/teachers",
        element: (
          <InstitutionScope>
            <RequirePermission permission="teacher:read">
              <Screen>
                <TeacherListPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/teachers/new",
        element: (
          <InstitutionScope>
            <RequirePermission permission="teacher:create">
              <Screen>
                <TeacherFormPage mode="create" />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/teachers/:teacherId",
        element: (
          <InstitutionScope>
            <RequirePermission permission="teacher:read">
              <Screen>
                <TeacherDetailPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/teachers/:teacherId/edit",
        element: (
          <InstitutionScope>
            <RequirePermission permission="teacher:update">
              <Screen>
                <TeacherFormPage mode="edit" />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/classes",
        element: (
          <InstitutionScope>
            <RequirePermission permission="class:read">
              <Screen>
                <ClassListPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/teaching-assignments",
        element: (
          <InstitutionScope>
            <RequirePermission permission="class:update">
              <Screen>
                <TeachingAssignmentsPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/classes/:classId",
        element: (
          <InstitutionScope>
            <RequirePermission permission="class:read">
              <Screen>
                <ClassDetailPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/students",
        element: (
          <InstitutionScope>
            <RequirePermission permission="student:read">
              <Screen>
                <StudentListPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/students/:studentId",
        element: (
          <InstitutionScope>
            <RequirePermission permission="student:read">
              <Screen>
                <StudentDetailPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/setup",
        element: (
          <InstitutionScope>
            <RequirePermission permission="academic:viewAll">
              <Screen>
                <SetupStatusPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/attendance",
        element: (
          <InstitutionScope>
            <RequirePermission permission="attendance:read">
              <Screen>
                <AttendancePage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/teacher-attendance",
        element: (
          <InstitutionScope>
            <RequirePermission permission="attendance:teachers">
              <Screen>
                <AttendancePage teacher />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/leave-requests",
        element: (
          <InstitutionScope>
            <RequirePermission permission="leave:read">
              <Screen>
                <LeaveRequestsPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "institutions/:institutionId/promotion",
        element: (
          <InstitutionScope>
            <RequirePermission permission="enrollment:promote">
              <Screen>
                <PromotionPage />
              </Screen>
            </RequirePermission>
          </InstitutionScope>
        ),
      },
      {
        path: "admin",
        element: (
          <PlatformOnly>
            <Outlet />
          </PlatformOnly>
        ),
        children: [
          {
            index: true,
            element: (
              <RequirePermission permission="institution:read">
                <Screen>
                  <DashboardPage />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "institutions",
            element: (
              <RequirePermission permission="institution:read">
                <Screen>
                  <InstitutionListPage />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "institutions/new",
            element: (
              <RequirePermission permission="institution:create">
                <Screen>
                  <CreateInstitutionPage />
                </Screen>
              </RequirePermission>
            ),
          },
        ],
      },
      {
        path: "institutions/:institutionId",
        element: (
          <InstitutionScope>
            <Outlet />
          </InstitutionScope>
        ),
        children: [
          {
            index: true,
            element: (
              <RequirePermission permission="institution:read">
                <Screen>
                  <InstitutionOverviewPage />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "edit",
            element: (
              <PlatformOnly>
                <RequirePermission permission="institution:update">
                  <Screen>
                    <EditInstitutionPage />
                  </Screen>
                </RequirePermission>
              </PlatformOnly>
            ),
          },
          {
            path: "roles",
            element: (
              <RequirePermission permission="role:read">
                <Screen>
                  <RoleListPage />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "roles/new",
            element: (
              <RequirePermission permission="role:create">
                <Screen>
                  <RoleFormPage mode="create" />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "roles/:roleId",
            element: (
              <RequirePermission permission="role:read">
                <Screen>
                  <RoleDetailPage />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "roles/:roleId/edit",
            element: (
              <RequirePermission permission="role:update">
                <Screen>
                  <RoleFormPage mode="edit" />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "users",
            element: (
              <RequirePermission permission="user:read">
                <Screen>
                  <UserListPage />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "users/new",
            element: (
              <RequirePermission permission="user:create">
                <Screen>
                  <UserFormPage mode="create" />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "users/:userId",
            element: (
              <RequirePermission permission="user:read">
                <Screen>
                  <UserDetailPage />
                </Screen>
              </RequirePermission>
            ),
          },
          {
            path: "users/:userId/edit",
            element: (
              <RequirePermission permission="user:update">
                <Screen>
                  <UserFormPage mode="edit" />
                </Screen>
              </RequirePermission>
            ),
          },
          { path: "*", element: <NotFoundPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
