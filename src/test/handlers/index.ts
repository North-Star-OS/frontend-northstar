import { http, HttpResponse } from "msw";
import { institutionPreviewRows } from "@/test/fixtures/institutions";

export const handlers = [
  http.get("/api/v1/institutions", ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get("page") ?? 1);
    const limit = Number(url.searchParams.get("limit") ?? 20);
    const data = institutionPreviewRows.slice((page - 1) * limit, page * limit);
    return HttpResponse.json({
      data,
      meta: { page, limit, total: institutionPreviewRows.length },
    });
  }),
];
