import {
  BookOpen,
  Building2,
  CalendarRange,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Users,
  UserRound,
  School,
  GraduationCap,
  ClipboardCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import type { SessionUser } from "@/shared/auth/session";

export type NavigationItem = {
  label: string;
  to: string;
  permission?: string;
  icon: LucideIcon;
};

export function getNavigationItems(user: SessionUser): NavigationItem[] {
  if (user.role.scope === "platform") {
    return [
      { label: "Dashboard", to: "/admin", icon: LayoutDashboard },
      ...(user.permissions.includes("institution:read")
        ? [
            {
              label: "Institutions",
              to: "/admin/institutions",
              permission: "institution:read",
              icon: Building2,
            },
          ]
        : []),
      { label: "Account settings", to: "/account", icon: Settings },
    ];
  }
  const id = user.institutionId ?? "";
  return [
    {
      label: "Overview",
      to: `/institutions/${id}`,
      permission: "institution:read",
      icon: LayoutDashboard,
    },
    ...(user.permissions.includes("academic:viewAll")
      ? [
          {
            label: "Academic setup",
            to: `/institutions/${id}/setup`,
            permission: "academic:viewAll",
            icon: ClipboardCheck,
          },
        ]
      : []),
    ...(user.permissions.includes("attendance:read")
      ? [
          {
            label: "Student attendance",
            to: `/institutions/${id}/attendance`,
            permission: "attendance:read",
            icon: ClipboardCheck,
          },
        ]
      : []),
    ...(user.permissions.includes("attendance:teachers")
      ? [
          {
            label: "Teacher attendance",
            to: `/institutions/${id}/teacher-attendance`,
            permission: "attendance:teachers",
            icon: UserRound,
          },
        ]
      : []),
    ...(user.permissions.includes("leave:read")
      ? [
          {
            label: "Leave requests",
            to: `/institutions/${id}/leave-requests`,
            permission: "leave:read",
            icon: CalendarRange,
          },
        ]
      : []),
    ...(user.permissions.includes("enrollment:promote")
      ? [
          {
            label: "Promotion",
            to: `/institutions/${id}/promotion`,
            permission: "enrollment:promote",
            icon: TrendingUp,
          },
        ]
      : []),
    ...(user.permissions.includes("academicYear:read")
      ? [
          {
            label: "Academic years",
            to: `/institutions/${id}/academic-years`,
            permission: "academicYear:read",
            icon: CalendarRange,
          },
        ]
      : []),
    ...(user.permissions.includes("department:read")
      ? [
          {
            label: "Departments",
            to: `/institutions/${id}/departments`,
            permission: "department:read",
            icon: Building2,
          },
        ]
      : []),
    ...(user.permissions.includes("subject:read")
      ? [
          {
            label: "Subjects",
            to: `/institutions/${id}/subjects`,
            permission: "subject:read",
            icon: BookOpen,
          },
        ]
      : []),
    ...(user.permissions.includes("teacher:read")
      ? [
          {
            label: "Teachers",
            to: `/institutions/${id}/teachers`,
            permission: "teacher:read",
            icon: UserRound,
          },
        ]
      : []),
    ...(user.permissions.includes("class:read")
      ? [
          {
            label: "Classes",
            to: `/institutions/${id}/classes`,
            permission: "class:read",
            icon: School,
          },
        ]
      : []),
    ...(user.permissions.includes("class:update")
      ? [
          {
            label: "Teaching assignments",
            to: `/institutions/${id}/teaching-assignments`,
            permission: "class:update",
            icon: BookOpen,
          },
        ]
      : []),
    ...(user.permissions.includes("student:read")
      ? [
          {
            label: "Students",
            to: `/institutions/${id}/students`,
            permission: "student:read",
            icon: GraduationCap,
          },
        ]
      : []),
    ...(user.permissions.includes("user:read")
      ? [
          {
            label: "Users",
            to: `/institutions/${id}/users`,
            permission: "user:read",
            icon: Users,
          },
        ]
      : []),
    ...(user.permissions.includes("role:read")
      ? [
          {
            label: "Roles",
            to: `/institutions/${id}/roles`,
            permission: "role:read",
            icon: ShieldCheck,
          },
        ]
      : []),
    { label: "Account settings", to: "/account", icon: Settings },
  ];
}
