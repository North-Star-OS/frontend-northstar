import { useInstitutions } from "@/features/institutions";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";
import { DashboardMetric } from "../components/DashboardMetric";
import { InstitutionHealthCard } from "../components/InstitutionHealthCard";
import { RecentInstitutions } from "../components/RecentInstitutions";
import { Building2, CheckCircle2, GraduationCap, CircleAlert, Plus, ArrowRight } from "lucide-react";
import { Link } from "react-router";

export function DashboardPage() {
  const all = useInstitutions({ page: 1, limit: 5 });
  const active = useInstitutions({ page: 1, limit: 1, status: "active" });
  const suspended = useInstitutions({ page: 1, limit: 1, status: "suspended" });
  const schools = useInstitutions({ page: 1, limit: 1, type: "school" });
  const { user } = useAuth();
  const loading = all.isLoading || active.isLoading || suspended.isLoading || schools.isLoading;
  const error = all.error ?? active.error ?? suspended.error ?? schools.error;

  return (
    <div className="space-y-[14px]">
      <section className="mb-[23px] flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Platform overview</p><h1 className="mt-[9px] font-display text-[25px] font-bold leading-tight tracking-[-.9px] text-[#27283b]">Good morning, {user?.name.split(" ")[0]}</h1><p className="mt-[5px] text-[11px] text-[#9294a6]">Here’s what’s happening across your institutions today.</p></div>
        {user?.permissions.includes("institution:create") && <Link to="/admin/institutions/new" className="inline-flex h-[35px] items-center justify-center gap-[7px] self-start rounded-[7px] border border-[#675fe1] bg-[#6c63e9] px-3 text-[10px] font-semibold text-white no-underline shadow-[0_3px_6px_#6c63e925] hover:bg-[#5c54d2] sm:self-auto"><Plus size={14} />Add institution</Link>}
      </section>
      {error && <div role="alert" className="rounded-lg border border-[#f1d7d5] bg-[#fff7f6] p-4 text-[11px] text-[#a64b48]">{error instanceof ApiError && error.status === 403 ? "You don’t have permission to view the platform dashboard." : "We couldn’t load the dashboard. Check your connection and retry."}<button onClick={() => { void all.refetch(); void active.refetch(); void suspended.refetch(); void schools.refetch(); }} className="ml-3 font-semibold underline">Retry</button></div>}
      <section aria-label="Institution summary" className="grid grid-cols-2 gap-[13px] xl:grid-cols-4">
        {loading ? [0, 1, 2, 3].map((value) => <div key={value} className="h-[105px] animate-pulse rounded-[10px] border border-[#edecf3] bg-white" />) : <>
          <DashboardMetric title="Total institutions" value={all.data?.meta.total ?? 0} detail="In the platform directory" icon={<Building2 size={15} />} tone="violet" />
          <DashboardMetric title="Active institutions" value={active.data?.meta.total ?? 0} detail="Currently operating" icon={<CheckCircle2 size={15} />} tone="green" />
          <DashboardMetric title="Needs attention" value={suspended.data?.meta.total ?? 0} detail="Suspended institutions" icon={<CircleAlert size={15} />} tone="amber" />
          <DashboardMetric title="Schools" value={schools.data?.meta.total ?? 0} detail="Across the platform" icon={<GraduationCap size={15} />} tone="blue" />
        </>}
      </section>
      {!loading && !error && <>
        <section className="grid gap-[13px] pt-0.5 lg:grid-cols-[minmax(0,1.62fr)_minmax(300px,1fr)]"><InstitutionHealthCard active={active.data?.meta.total ?? 0} suspended={suspended.data?.meta.total ?? 0} total={all.data?.meta.total ?? 0} /><div className="rounded-[10px] border border-[#edecf3] bg-white p-[17px] shadow-[0_2px_6px_#28264a04]"><h2 className="font-display text-[12px] font-bold">Quick links</h2><p className="mt-1 text-[9px] text-[#9a9baa]">Common platform tasks</p><Link to="/admin/institutions" className="mt-4 flex items-center justify-between border-t border-[#f1f1f5] py-3 text-[10px] text-[#48495c] no-underline"><span>Browse institutions</span><ArrowRight size={13} className="text-[#6c63e9]" /></Link>{user?.permissions.includes("institution:create") && <Link to="/admin/institutions/new" className="flex items-center justify-between border-t border-[#f1f1f5] py-3 text-[10px] text-[#48495c] no-underline"><span>Add an institution</span><ArrowRight size={13} className="text-[#6c63e9]" /></Link>}</div></section>
        <RecentInstitutions institutions={all.data?.data ?? []} />
      </>}
      <footer className="flex justify-between px-1 text-[9px] text-[#a1a2b1]"><span>Northstar School OS</span><span>Platform administration</span></footer>
    </div>
  );
}
