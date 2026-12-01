import { useMemo } from "react";
import { Building2, CheckCircle2, GraduationCap, Landmark, Plus } from "lucide-react";
import { Link } from "react-router";
import { institutionPreviewRows } from "@/test/fixtures/institutions";
import { MetricCard } from "@/test/components/MetricCard";
import { InstitutionMixCard } from "@/test/components/InstitutionMixCard";
import { NeedsAttentionCard } from "@/test/components/NeedsAttentionCard";
import { InstitutionDirectoryCard } from "@/test/components/InstitutionDirectoryCard";

export function DashboardPreviewPage() {
  const counts = useMemo(() => {
    const schools = institutionPreviewRows.filter((row) => row.type === "school");
    const colleges = institutionPreviewRows.filter((row) => row.type === "college");
    return {
      active: institutionPreviewRows.filter((row) => row.status === "active").length,
      schools: schools.length,
      colleges: colleges.length,
      suspended: institutionPreviewRows.filter((row) => row.status === "suspended"),
      activeSchools: schools.filter((row) => row.status === "active").length,
      activeColleges: colleges.filter((row) => row.status === "active").length,
    };
  }, []);
  const today = new Intl.DateTimeFormat("en-IN", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-[14px]">
      <section className="mb-[23px] flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">{today}</p>
          <h1 className="mt-[9px] font-display text-[25px] font-bold leading-tight tracking-[-.9px] text-[#27283b]">Good morning, Priya</h1>
          <p className="mt-[5px] text-[11px] text-[#9294a6]">Here’s what’s happening across your institutions today.</p>
        </div>
        <Link to="/admin/institutions" className="inline-flex h-[35px] items-center justify-center gap-[7px] self-start rounded-[7px] border border-[#675fe1] bg-[#6c63e9] px-3 text-[10px] font-semibold text-white no-underline shadow-[0_3px_6px_#6c63e925] hover:bg-[#5c54d2] sm:self-auto">
          <Plus size={14} /> Add institution
        </Link>
      </section>

      <section aria-label="Institution summary" className="grid grid-cols-2 gap-[13px] xl:grid-cols-4">
        <MetricCard title="Total institutions" value={institutionPreviewRows.length.toLocaleString()} detail="In the platform directory" icon={Building2} tone="indigo" />
        <MetricCard title="Active institutions" value={counts.active.toLocaleString()} detail="Currently operating" icon={CheckCircle2} tone="green" />
        <MetricCard title="Schools" value={counts.schools.toLocaleString()} detail={`${counts.activeSchools} active · ${counts.schools - counts.activeSchools} suspended`} icon={GraduationCap} tone="amber" />
        <MetricCard title="Colleges" value={counts.colleges.toLocaleString()} detail={`${counts.activeColleges} active · ${counts.colleges - counts.activeColleges} suspended`} icon={Landmark} tone="rose" />
      </section>

      <section className="grid gap-[13px] pt-0.5 lg:grid-cols-[minmax(0,1.62fr)_minmax(300px,1fr)]">
        <InstitutionMixCard schools={counts.schools} colleges={counts.colleges} activeSchools={counts.activeSchools} activeColleges={counts.activeColleges} />
        <NeedsAttentionCard institutions={counts.suspended} />
      </section>

      <InstitutionDirectoryCard />
      <footer className="flex justify-between px-1 text-[9px] text-[#a1a2b1]">
        <span>Preview uses sample institution records.</span>
        <span>School year 2026–27</span>
      </footer>
    </div>
  );
}
