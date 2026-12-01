export const institutionsKeys = {
  all: ["institutions"] as const,
  detail: (id: string) => [...institutionsKeys.all, "detail", id] as const,
  list: (params: {
    page: number;
    limit: number;
    q?: string;
    type?: string;
    status?: string;
  }) => [...institutionsKeys.all, "list", params] as const,
};
