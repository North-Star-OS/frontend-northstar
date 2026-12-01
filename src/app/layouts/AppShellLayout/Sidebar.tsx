import { ChevronDown, LogOut, X } from "lucide-react";
import { Link, useLocation, useSearchParams } from "react-router";
import { Brand } from "./Brand";
import { getNavigationItems } from "./navigation";
import { useAuth } from "@/shared/auth/AuthContext";

export function Sidebar({ mobileOpen, onClose }: { mobileOpen: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  if (!user) return null;
  const navigationItems = getNavigationItems(user);
  const initials = user.name.split(" ").map((part) => part[0]).slice(0, 2).join("");

  return <>
    {mobileOpen && <button type="button" aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-40 bg-[#20202a]/35 md:hidden" />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[252px] flex-col border-r border-[#eeeeF4] bg-white px-[17px] pb-[14px] pt-[25px] transition-transform duration-200 md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="mb-[31px] flex items-center justify-between"><Brand /><button type="button" aria-label="Close navigation" onClick={onClose} className="grid size-8 place-items-center rounded-lg text-[#9293a3] hover:bg-[#f7f7fb] md:hidden"><X size={18} /></button></div>
      <div className="flex w-full items-center gap-2.5 rounded-[10px] border border-[#ececf3] bg-white p-[9px] text-left">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#f1efff] text-[11px] font-bold text-[#6c63e9]">{user.role.scope === "platform" ? "NS" : "SC"}</span>
        <span className="min-w-0 flex-1"><span className="block truncate text-[11px] font-semibold text-[#37384b]">{user.role.scope === "platform" ? "Northstar Platform" : "Institution workspace"}</span><span className="mt-[3px] block truncate text-[10px] text-[#999aab]">{user.role.scope === "platform" ? "Platform administration" : `Institution · ${user.institutionId?.slice(-6) ?? "workspace"}`}</span></span>
        <ChevronDown size={15} className="text-[#8b8c9b]" />
      </div>
      <p className="mb-[10px] ml-[10px] mt-[30px] text-[9px] font-bold tracking-[1.15px] text-[#a5a6b5]">{user.role.scope === "platform" ? "PLATFORM" : "SCHOOL"}</p>
      <nav aria-label="Main navigation" className="grid gap-[3px]">{navigationItems.map((item) => {
        const active = item.to === "/admin" || item.to.startsWith("/institutions/") && !item.to.endsWith("/users") && !item.to.endsWith("/roles")
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to);
        const Icon = item.icon;
        const academicParams = new URLSearchParams();
        for (const key of ["year", "term"]) {
          const value = searchParams.get(key);
          if (value && item.to.startsWith("/institutions/")) academicParams.set(key, value);
        }
        const to = { pathname: item.to, search: academicParams.size ? `?${academicParams.toString()}` : "" };
        return <Link key={item.to} to={to} onClick={onClose} aria-current={active ? "page" : undefined} className={`flex h-[39px] items-center gap-3 rounded-lg px-[10px] text-[12px] no-underline transition-colors ${active ? "bg-[#f1efff] font-semibold text-[#5f57d9]" : "font-medium text-[#686a7d] hover:bg-[#f8f7ff] hover:text-[#574fd1]"}`}><Icon size={17} className={active ? "text-[#6c63e9]" : "text-[#999aab]"} />{item.label}</Link>;
      })}</nav>
      <div className="mt-auto border-t border-[#ececf3] pt-[14px]"><div className="flex items-center gap-[9px] px-[3px]"><span className="grid size-[29px] shrink-0 place-items-center rounded-full bg-[#f8e6da] text-[9px] font-bold text-[#a66e53]">{initials}</span><span className="min-w-0 flex-1"><span className="block truncate text-[10px] font-semibold text-[#37384b]">{user.name}</span><span className="mt-[3px] block truncate text-[9px] text-[#999aab]">{user.role.name ?? "Administrator"}</span></span></div><button type="button" onClick={() => void logout()} className="mt-3 flex h-8 w-full items-center gap-2 rounded-lg px-2 text-[10px] text-[#9293a3] hover:bg-[#fff7f6] hover:text-[#a64b48]"><LogOut size={14} />Sign out</button></div>
    </aside>
  </>;
}
