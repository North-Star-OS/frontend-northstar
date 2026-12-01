export type ApiEnvelope<T> = { data: T };
export type ApiList<T> = {
  data: T[];
  meta: { page: number; limit: number; total: number };
};
export type ApiErrorBody = {
  error: { code: string; message: string; details: unknown };
};
