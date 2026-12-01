import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useSearchParams } from "react-router";
import { AuthLayout } from "@/shared/components";
import { ApiError } from "@/shared/api/ApiError";
import { acceptInviteRequest } from "../api/auth.api";
import { acceptInviteSchema } from "../schemas/auth.schemas";
import { AuthField } from "../components/AuthField";
import { AuthHeading } from "../components/AuthHeading";
import { AuthMessage } from "../components/AuthMessage";
import { AuthSubmitButton } from "../components/AuthSubmitButton";

type Values = { password: string; confirmPassword: string };

export function AcceptInvitePage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [complete, setComplete] = useState(false);
  const [serverError, setServerError] = useState<string | null>(token ? null : "This invitation link is missing its token.");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(acceptInviteSchema) });

  async function submit(values: Values) {
    setServerError(null);
    try { await acceptInviteRequest({ token, password: values.password }); setComplete(true); }
    catch (error) { setServerError(error instanceof ApiError && error.code === "INVALID_INVITE" ? "This invitation is invalid or has expired. Ask your administrator to send a new one." : "We couldn’t accept this invitation. Please try again."); }
  }

  return (
    <AuthLayout>
      <AuthHeading title="Set up your account" subtitle="Create a password to accept your invitation and get started." />
      {complete ? <><AuthMessage tone="success">Your account is ready. Sign in to continue.</AuthMessage><Link to="/login" className="mt-4 block text-center text-[10px] font-semibold text-[#625ad9] no-underline hover:underline">Go to sign in</Link></> : (
        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          {serverError && <AuthMessage>{serverError}</AuthMessage>}
          <AuthField label="Create password" type="password" autoComplete="new-password" registration={register("password")} error={errors.password?.message} />
          <AuthField label="Confirm password" type="password" autoComplete="new-password" registration={register("confirmPassword")} error={errors.confirmPassword?.message} />
          <AuthSubmitButton pending={isSubmitting}>Accept invitation</AuthSubmitButton>
        </form>
      )}
    </AuthLayout>
  );
}
