import { useState } from "react";
import { Outlet, useLocation } from "react-router";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { AcademicContextBar } from "./AcademicContextBar";

export function AppShellLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const currentPage = location.pathname.startsWith("/admin/institutions")
    ? location.pathname.includes("/new") ? "Add institution" : "Institutions"
    : location.pathname.startsWith("/admin")
      ? "Dashboard"
      : location.pathname.startsWith("/account")
        ? "Account settings"
        : location.pathname.includes("/users")
          ? "Users"
          : location.pathname.includes("/roles")
            ? "Roles"
          : location.pathname.includes("/academic-years")
            ? "Academic years"
            : location.pathname.includes("/departments")
              ? "Departments"
              : location.pathname.includes("/subjects")
                ? "Subjects"
                : location.pathname.includes("/teachers")
                  ? "Teachers"
                  : location.pathname.includes("/classes")
                    ? "Classes"
                    : location.pathname.includes("/students")
                      ? "Students"
                      : location.pathname.includes("/setup")
                        ? "Academic setup"
                        : location.pathname.includes("/promotion")
                          ? "Student promotion"
            : location.pathname.endsWith("/edit")
              ? "Edit institution"
              : "Overview";

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <TopBar currentPage={currentPage} onOpenNavigation={() => setMobileOpen(true)} />
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="min-h-screen min-w-0 px-4 pb-8 pt-[94px] sm:px-6 md:ml-[252px] md:px-[39px]">
        <div className="mx-auto max-w-[1500px]">
          <AcademicContextBar />
          <Outlet />
        </div>
      </main>
    </div>
  );
}
