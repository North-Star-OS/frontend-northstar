export const rolesKeys = {
  all: ["roles"] as const,
  list: (institutionId: string, params: { page: number; limit: number; q?: string }) => [...rolesKeys.all, institutionId, "list", params] as const,
  detail: (institutionId: string, roleId: string) => [...rolesKeys.all, institutionId, "detail", roleId] as const,
  permissions: ["permissions", "grantable"] as const,
};
