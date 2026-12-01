import type { UseFormRegisterReturn } from "react-hook-form";

export function AuthField({ label, type = "text", autoComplete, registration, error, disabled = false }: {
  label: string;
  type?: string;
  autoComplete?: string;
  registration: UseFormRegisterReturn;
  error?: string;
  disabled?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold text-[#4b4c5d]">{label}</span>
      <input {...registration} type={type} autoComplete={autoComplete} disabled={disabled} aria-invalid={Boolean(error)} className={`h-11 w-full rounded-[7px] border bg-white px-3 text-[12px] text-[#292a3e] outline-none transition focus:border-[#6c63e9] focus:ring-2 focus:ring-[#6c63e9]/15 disabled:bg-[#fafafd] disabled:text-[#9293a3] ${error ? "border-[#dc7777]" : "border-[#e5e5ed]"}`} />
      {error && <span role="alert" className="mt-1 block text-[10px] text-[#b84343]">{error}</span>}
    </label>
  );
}
