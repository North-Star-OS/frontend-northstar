import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation, useParams } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { PermissionProvider } from "@/shared/auth/PermissionContext";

export function RouteLoading() {
  return <div role="status" aria-label="Loading" className="grid min-h-[50vh] place-items-center"><span className="size-7 animate-spin rounded-full border-2 border-[#e8e6fb] border-t-[#6c63e9]" /></div>;
}

export function ForbiddenPage() {
  return <section className="mx-auto max-w-lg rounded-xl border border-[#edecf3] bg-white p-8 text-center"><p className="text-[10px] font-bold uppercase tracking-widest text-[#6c63e9]">403 · Access denied</p><h1 className="mt-3 font-display text-xl font-bold text-[#292a3e]">You can’t open this page</h1><p className="mt-2 text-[12px] leading-5 text-[#85879a]">Your account doesn’t have permission to view this section. Ask your administrator if you think you need access.</p></section>;
}

export function RequireAuth({ children }: { children?: ReactNode }) {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === "loading") return <RouteLoading />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  return <PermissionProvider permissions={user.permissions}>{children ?? <Outlet />}</PermissionProvider>;
}

export function PublicOnly({ children }: { children: ReactNode }) {
  const { status, user } = useAuth();
  if (status === "loading") return <RouteLoading />;
  if (user) return <Navigate to={user.role.scope === "platform" ? "/admin" : `/institutions/${user.institutionId}`} replace />;
  return children;
}

export function PlatformOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (user?.role.scope !== "platform") return <ForbiddenPage />;
  return children;
}

export function InstitutionScope({ children }: { children: ReactNode }) {
  const { institutionId } = useParams();
  const { user } = useAuth();
  if (user?.role.scope !== "platform" && user?.institutionId !== institutionId) return <ForbiddenPage />;
  return children;
}

export function RequirePermission({ permission, children }: { permission: string; children: ReactNode }) {
  const { user } = useAuth();
  if (!user?.permissions.includes(permission)) return <ForbiddenPage />;
  return children;
}
