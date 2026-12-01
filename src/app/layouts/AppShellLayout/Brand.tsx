import { Link } from "react-router";
import { useAuth } from "@/shared/auth/AuthContext";

export function Brand() {
  const { user } = useAuth();
  return (
    <Link to={user?.role.scope === "platform" ? "/admin" : `/institutions/${user?.institutionId ?? ""}`} className="flex items-center gap-2.5 px-1 no-underline">
      <span className="grid size-8 place-items-center rounded-[10px] bg-brand font-display text-[17px] font-extrabold text-white shadow-[0_4px_10px_#6c63e94a]">
        N
      </span>
      <span className="font-display text-[18px] font-extrabold tracking-[-.7px] text-[#24263b]">
        northstar
        <small className="mt-[-1px] block font-sans text-[8px] font-bold tracking-[1.65px] text-[#a0a0b1]">
          SCHOOL OS
        </small>
      </span>
    </Link>
  );
}
