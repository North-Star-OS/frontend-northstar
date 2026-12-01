import { createContext, useContext } from "react";

const PermissionContext = createContext<ReadonlySet<string>>(new Set());

export function PermissionProvider({
  children,
  permissions,
}: {
  children: React.ReactNode;
  permissions: readonly string[];
}) {
  return (
    <PermissionContext.Provider value={new Set(permissions)}>
      {children}
    </PermissionContext.Provider>
  );
}

export function usePermissions(): ReadonlySet<string> {
  return useContext(PermissionContext);
}
