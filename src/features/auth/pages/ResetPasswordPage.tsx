import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useSearchParams } from "react-router";
import { AuthLayout } from "@/shared/components";
import { ApiError } from "@/shared/api/ApiError";
import { resetPasswordRequest } from "../api/auth.api";
import { newPasswordSchema } from "../schemas/auth.schemas";
import { AuthField } from "../components/AuthField";
import { AuthHeading } from "../components/AuthHeading";
import { AuthMessage } from "../components/AuthMessage";
import { AuthSubmitButton } from "../components/AuthSubmitButton";

type Values = { password: string; confirmPassword: string };

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [complete, setComplete] = useState(false);
  const [serverError, setServerError] = useState<string | null>(token ? null : "This password reset link is missing its token.");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(newPasswordSchema) });

  async function submit(values: Values) {
    setServerError(null);
    try { await resetPasswordRequest(token, values.password); setComplete(true); }
    catch (error) { setServerError(error instanceof ApiError && error.code === "INVALID_RESET_TOKEN" ? "This reset link is invalid or has expired. Request a new one." : "We couldn’t reset your password. Please try again."); }
  }

  return (
    <AuthLayout>
      <AuthHeading title="Choose a new password" subtitle="Use 10 to 72 characters. You’ll need to sign in again on your devices." />
      {complete ? <AuthMessage tone="success">Your password has been reset. You can now sign in with the new password.</AuthMessage> : (
        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          {serverError && <AuthMessage>{serverError}</AuthMessage>}
          <AuthField label="New password" type="password" autoComplete="new-password" registration={register("password")} error={errors.password?.message} />
          <AuthField label="Confirm new password" type="password" autoComplete="new-password" registration={register("confirmPassword")} error={errors.confirmPassword?.message} />
          <AuthSubmitButton pending={isSubmitting}>Reset password</AuthSubmitButton>
        </form>
      )}
      <Link to="/login" className="mt-5 block text-center text-[10px] font-semibold text-[#625ad9] no-underline hover:underline">Back to sign in</Link>
    </AuthLayout>
  );
}
