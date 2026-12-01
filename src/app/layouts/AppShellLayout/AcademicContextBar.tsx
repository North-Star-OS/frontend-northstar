import { useQuery } from "@tanstack/react-query";
import { useLocation } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";
import { getInstitution, institutionsKeys } from "@/features/institutions";
import { useAcademicYears } from "@/features/academic-years";
import { getAcademicErrorMessage, ReadOnlyBanner, SelectedYearStatus, TermSelector, YearSelector, useSelectedTerm, useSelectedYear } from "@/shared/academic";

export function AcademicContextBar() {
  const { user } = useAuth();
  const location = useLocation();
  const pathInstitutionId = location.pathname.match(/^\/institutions\/([^/]+)/)?.[1];
  const isPlatformUser = user?.role.scope === "platform";
  const canReadYear = Boolean(user?.permissions.includes("academicYear:read"));
  const canReadInstitution = Boolean(user?.permissions.includes("institution:read"));
  const institutionId = isPlatformUser ? pathInstitutionId ?? "" : user?.institutionId ?? "";
  const institutionQuery = useQuery({
    queryKey: institutionsKeys.detail(institutionId),
    queryFn: () => getInstitution(institutionId),
    enabled: Boolean(isPlatformUser && pathInstitutionId && canReadInstitution && canReadYear),
  });
  const institutionType = isPlatformUser ? institutionQuery.data?.type : user?.institution?.type;
  const yearsQuery = useAcademicYears(institutionId, canReadYear && (!isPlatformUser || Boolean(institutionType)));
  const years = yearsQuery.data?.data ?? [];
  const { year, selectYear, isReadOnly } = useSelectedYear(years);
  const { term, selectTerm } = useSelectedTerm(institutionType ?? "school");
  const requestError = isPlatformUser && institutionQuery.isError ? institutionQuery.error : yearsQuery.error;
  const errorMessage = requestError instanceof ApiError && requestError.status === 403
    ? "You don’t have access to this academic year list."
    : requestError instanceof ApiError && requestError.status === 404
      ? "This institution or academic year was not found."
      : requestError ? getAcademicErrorMessage(requestError) : undefined;

  if (!user || !canReadYear || !institutionId || (isPlatformUser && !pathInstitutionId)) return null;

  return (
    <section aria-label="Academic context" className="mb-5 space-y-3">
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-line bg-white p-3 shadow-sm sm:px-4">
        <div className="mr-auto min-w-32">
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Academic context</p>
          <p className="mt-0.5 max-w-52 truncate text-[11px] font-semibold text-ink">{isPlatformUser ? institutionQuery.data?.name ?? "Institution workspace" : user.institution?.name ?? "Institution workspace"}</p>
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex-none">
          <div className="min-w-40 flex-1 sm:flex-none">
            <YearSelector
              institutionId={institutionId}
              years={years}
              selectedId={year?.id}
              loading={yearsQuery.isLoading || (isPlatformUser && institutionQuery.isLoading)}
              error={yearsQuery.isError || (isPlatformUser && institutionQuery.isError)}
              errorMessage={errorMessage}
              onChange={selectYear}
              onRetry={() => {
                if (isPlatformUser && institutionQuery.isError) void institutionQuery.refetch();
                else void yearsQuery.refetch();
              }}
            />
          </div>
          {institutionType === "college" && <TermSelector term={term} onChange={selectTerm} />}
          {year && <SelectedYearStatus year={year} />}
        </div>
      </div>
      {isReadOnly && year && <ReadOnlyBanner yearName={year.name} />}
    </section>
  );
}
