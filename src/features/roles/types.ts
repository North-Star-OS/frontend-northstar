export type Role = {
  id: string; key: string; name: string; description: string;
  scope: "platform" | "institution"; institutionId: string | null;
  permissions: string[]; isSystem: boolean; userCount?: number;
};
export type Permission = { key: string; description: string };
export type RoleInput = { name: string; description?: string; permissions: string[] };
