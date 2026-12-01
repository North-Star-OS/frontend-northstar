import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "react-router";
import { ApiError } from "@/shared/api/ApiError";
import { useAuth } from "@/shared/auth/AuthContext";
import { useSnackbar } from "@/shared/notifications/NotificationProvider";
import { changePasswordRequest, updateProfileRequest } from "../api/auth.api";
import { changePasswordSchema } from "../schemas/auth.schemas";
import { AuthField } from "../components/AuthField";
import { AuthMessage } from "../components/AuthMessage";
import { AuthSubmitButton } from "../components/AuthSubmitButton";

const profileSchema = z.object({ name: z.string().trim().min(1, "Enter your name").max(150), phone: z.string().max(40, "Use no more than 40 characters") });
type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof changePasswordSchema>;

export function AccountPage() {
  const { user, updateUser } = useAuth();
  const { notify } = useSnackbar();
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const profile = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "" } });
  const password = useForm<PasswordValues>({ resolver: zodResolver(changePasswordSchema) });
  const teacherManaged = user?.role.key === "teacher";

  useEffect(() => { profile.reset({ name: user?.name ?? "", phone: user?.phone ?? "" }); }, [profile, user]);

  async function saveProfile(values: ProfileValues) {
    setProfileError(null);
    try {
      const updated = await updateProfileRequest({ name: values.name, phone: values.phone.trim() || null });
      if (user) updateUser({ ...user, ...updated });
      notify("Your profile has been updated.");
    } catch (error) { setProfileError(error instanceof ApiError ? error.message : "Your profile could not be saved."); }
  }

  async function savePassword(values: PasswordValues) {
    setPasswordError(null);
    try {
      await changePasswordRequest({ currentPassword: values.currentPassword, newPassword: values.password });
      password.reset();
      notify("Your password has been changed. Other sessions have been signed out.");
    } catch (error) { setPasswordError(error instanceof ApiError && error.code === "CURRENT_PASSWORD_INVALID" ? "Your current password is incorrect." : error instanceof ApiError ? error.message : "Your password could not be changed."); }
  }

  return (
    <div className="mx-auto max-w-[850px] space-y-5">
      <header><p className="text-[9px] font-bold uppercase tracking-[1.1px] text-[#999bad]">Settings / Account</p><h1 className="mt-2 font-display text-[24px] font-bold tracking-[-.7px] text-[#27283b]">Your account</h1><p className="mt-1 text-[11px] text-[#9294a6]">Manage your profile and sign-in details.</p></header>
      <section className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6">
        <h2 className="font-display text-[13px] font-bold text-[#292a3e]">Profile details</h2>
        <p className="mb-5 mt-1 text-[10px] text-[#9294a7]">Email address · {user?.email}</p>
        {teacherManaged && <AuthMessage tone="info">Teacher profile details are managed in the Teachers section.{user?.permissions.includes("teacher:read") && user.institutionId && <> <Link to={`/institutions/${user.institutionId}/teachers`} className="font-semibold text-brand">Open Teachers</Link></>}</AuthMessage>}
        <form onSubmit={profile.handleSubmit(saveProfile)} className="space-y-4" noValidate>
          {profileError && <AuthMessage>{profileError}</AuthMessage>}
          <AuthField label="Full name" autoComplete="name" registration={profile.register("name")} error={profile.formState.errors.name?.message} disabled={teacherManaged} />
          <AuthField label="Phone number" type="tel" autoComplete="tel" registration={profile.register("phone")} error={profile.formState.errors.phone?.message} disabled={teacherManaged} />
          {!teacherManaged && <div className="max-w-[180px]"><AuthSubmitButton pending={profile.formState.isSubmitting}>Save profile</AuthSubmitButton></div>}
        </form>
      </section>
      <section className="rounded-[10px] border border-[#edecf3] bg-white p-5 sm:p-6">
        <h2 className="font-display text-[13px] font-bold text-[#292a3e]">Change password</h2>
        <p className="mb-5 mt-1 text-[10px] text-[#9294a7]">Choose a password between 10 and 72 characters.</p>
        <form onSubmit={password.handleSubmit(savePassword)} className="space-y-4" noValidate>
          {passwordError && <AuthMessage>{passwordError}</AuthMessage>}
          <AuthField label="Current password" type="password" autoComplete="current-password" registration={password.register("currentPassword")} error={password.formState.errors.currentPassword?.message} />
          <AuthField label="New password" type="password" autoComplete="new-password" registration={password.register("password")} error={password.formState.errors.password?.message} />
          <AuthField label="Confirm new password" type="password" autoComplete="new-password" registration={password.register("confirmPassword")} error={password.formState.errors.confirmPassword?.message} />
          <div className="max-w-[180px]"><AuthSubmitButton pending={password.formState.isSubmitting}>Change password</AuthSubmitButton></div>
        </form>
      </section>
    </div>
  );
}
