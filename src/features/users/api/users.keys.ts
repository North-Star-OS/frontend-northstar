export const usersKeys = {
  all: ["users"] as const,
  list: (institutionId: string, filters: object) => [...usersKeys.all, institutionId, "list", filters] as const,
  detail: (institutionId: string, userId: string) => [...usersKeys.all, institutionId, "detail", userId] as const,
};
