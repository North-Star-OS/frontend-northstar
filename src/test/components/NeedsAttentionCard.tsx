import { ArrowRight, CircleAlert } from "lucide-react";
import type { Institution } from "@/features/institutions";
import { Link } from "react-router";

export function NeedsAttentionCard({ institutions }: { institutions: Institution[] }) {
  return (
    <section className="min-h-[302px] rounded-[10px] border border-[#edecf3] bg-white px-[17px] pb-[14px] pt-[17px] shadow-[0_2px_6px_#28264a04]">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="font-display text-[12px] font-bold text-[#292a3e]">Needs attention</h2>
          <p className="mt-[5px] text-[9px] text-[#9a9baa]">Institutions with a suspended status</p>
        </div>
        <span className="grid size-7 place-items-center rounded-md bg-[#fff4e6] text-[#d99a43]"><CircleAlert size={15} /></span>
      </div>
      <div className="mt-4 divide-y divide-[#f1f1f5]">
        {institutions.length ? institutions.slice(0, 4).map((institution) => (
          <div key={institution.id} className="flex min-h-[58px] items-center gap-2.5">
            <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-[#fff0ed] text-[9px] font-bold text-[#dc826e]">{institution.type === "school" ? "SC" : "CL"}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[10px] font-semibold text-[#48495c]">{institution.name}</span>
              <span className="mt-1 block text-[8px] text-[#9a9baa]">{institution.code}</span>
            </span>
            <span className="rounded bg-[#fff3e8] px-[6px] py-1 text-[8px] font-medium text-[#bd8053]">Review</span>
          </div>
        )) : <p className="py-8 text-center text-[10px] text-[#9294a7]">No institutions need attention.</p>}
      </div>
      <Link to="/admin/institutions" className="mt-2 flex items-center justify-center gap-1.5 border-t border-[#f1f1f5] pt-3 text-[9px] font-semibold text-[#625ad9] no-underline hover:text-[#4e47c4]">
        Review institution status <ArrowRight size={12} />
      </Link>
    </section>
  );
}
