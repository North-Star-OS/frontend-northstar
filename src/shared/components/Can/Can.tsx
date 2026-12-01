import type { ReactNode } from "react";
import { usePermissions } from "@/shared/auth/PermissionContext";

export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: string;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const permissions = usePermissions();
  return permissions.has(permission) ? children : fallback;
}
