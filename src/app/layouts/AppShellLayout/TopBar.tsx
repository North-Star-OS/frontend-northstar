import { useState, type FormEvent } from "react";
import { Bell, Menu, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";

export function TopBar({
  currentPage,
  onOpenNavigation,
}: {
  currentPage: string;
  onOpenNavigation: () => void;
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("q", search.trim());
    const currentParams = new URLSearchParams(location.search);
    if (user?.role.scope !== "platform") {
      for (const key of ["year", "term"]) {
        const value = currentParams.get(key);
        if (value) params.set(key, value);
      }
    }
    const base = user?.role.scope === "platform" ? "/admin/institutions" : `/institutions/${user?.institutionId}/users`;
    navigate(`${base}${params.size ? `?${params.toString()}` : ""}`);
  }

  return (
    <header className="fixed left-0 right-0 top-0 z-30 flex h-[68px] items-center justify-between border-b border-[#ececf2] bg-white px-4 md:left-[252px] md:px-[39px]">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenNavigation}
          aria-label="Open navigation"
          className="grid size-8 shrink-0 place-items-center rounded-lg text-[#747588] hover:bg-[#f8f7ff] md:hidden"
        >
          <Menu size={19} />
        </button>
        <div className="truncate text-[11px] text-[#a1a1b0]">
          {user?.role.scope === "platform" ? "Platform" : "School"} <span className="px-[9px] text-[#ccc]">/</span>
          <span className="font-semibold text-[#4a4b5d]">{currentPage}</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {(user?.role.scope === "platform" || user?.permissions.includes("user:read")) && <form onSubmit={submitSearch} className="hidden h-[34px] w-[232px] items-center gap-2 rounded-[7px] border border-[#ececf3] px-[9px] text-[#999] sm:flex">
          <Search size={14} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="w-full min-w-0 bg-transparent text-[10px] outline-none placeholder:text-[#aaa]" placeholder={user?.role.scope === "platform" ? "Search institutions..." : "Search users..."} aria-label={user?.role.scope === "platform" ? "Search institutions" : "Search users"} />
          <kbd className="whitespace-nowrap rounded border border-[#e8e8ef] px-1 py-[2px] text-[9px] text-[#9b9cac]">⌘ K</kbd>
        </form>}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => setNotificationsOpen((open) => !open)}
            className="relative grid size-[30px] place-items-center rounded-[7px] border border-[#ececf2] bg-white text-[#747588] hover:bg-[#f8f7ff]"
          >
            <Bell size={15} />
            <span className="absolute right-[5px] top-[5px] size-[6px] rounded-full border border-white bg-[#f08d70]" />
          </button>
          {notificationsOpen && (
            <div className="absolute right-0 top-10 z-50 w-52 rounded-lg border border-[#ececf3] bg-white p-3 text-[11px] text-[#686a7d] shadow-lg">
              You’re all caught up.
            </div>
          )}
        </div>
        <span className="h-6 border-l border-[#ececf2]" />
        <span className="hidden max-w-32 truncate text-[11px] text-[#747588] sm:block">{user?.name}</span>
        <span className="grid size-[29px] place-items-center rounded-full bg-[#f8e6da] text-[9px] font-bold text-[#a66e53]">{user?.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span>
      </div>
    </header>
  );
}
