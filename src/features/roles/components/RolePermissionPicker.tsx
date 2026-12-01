import type { Permission } from "../types";

export function RolePermissionPicker({ permissions, selected, onChange, disabled = false }: { permissions: Permission[]; selected: string[]; onChange: (value: string[]) => void; disabled?: boolean }) {
  const groups = permissions.reduce<Record<string, Permission[]>>((result, permission) => {
    const [resource] = permission.key.split(":");
    (result[resource ?? "other"] ??= []).push(permission);
    return result;
  }, {});
  function toggle(key: string) { onChange(selected.includes(key) ? selected.filter((item) => item !== key) : [...selected, key]); }
  return <div className="grid gap-3 sm:grid-cols-2">{Object.entries(groups).map(([resource, items]) => <fieldset key={resource} className="rounded-lg border border-[#ececf3] p-3"><legend className="px-1 text-[10px] font-bold capitalize text-[#525367]">{resource}</legend><div className="space-y-2">{items.map((permission) => <label key={permission.key} className={`flex items-start gap-2 text-[10px] ${disabled ? "opacity-60" : "cursor-pointer"}`}><input type="checkbox" checked={selected.includes(permission.key)} disabled={disabled} onChange={() => toggle(permission.key)} className="mt-0.5 accent-[#6c63e9]" /><span><span className="block font-semibold text-[#48495c]">{permission.key}</span><span className="mt-0.5 block text-[#9293a3]">{permission.description}</span></span></label>)}</div></fieldset>)}</div>;
}
