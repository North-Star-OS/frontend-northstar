import type { ReactNode } from "react";
import { Link } from "react-router";
import { GraduationCap } from "lucide-react";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-white md:grid-cols-[minmax(0,1fr)_minmax(440px,.85fr)]">
      <aside className="hidden flex-col justify-between bg-[#292844] p-10 text-white lg:flex lg:p-16">
        <Link to="/" className="flex items-center gap-2.5 font-display text-[18px] font-extrabold tracking-[-.5px] text-white no-underline">
          <span className="grid size-9 place-items-center rounded-[10px] bg-[#6c63e9]"><GraduationCap size={20} /></span>
          northstar
        </Link>
        <div className="max-w-[500px]">
          <p className="text-[10px] font-bold uppercase tracking-[1.3px] text-[#c2bfff]">School &amp; college administration</p>
          <h1 className="mt-5 font-display text-[38px] font-bold leading-[1.15] tracking-[-1.2px]">A clearer view of your institution.</h1>
          <p className="mt-4 max-w-[400px] text-[13px] leading-7 text-white/70">One calm workspace for the people who keep learning moving.</p>
        </div>
        <p className="text-[10px] text-white/45">Northstar School OS</p>
      </aside>
      <main className="grid place-items-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[420px]">{children}</div>
      </main>
    </div>
  );
}
