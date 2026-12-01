import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router";
import { AuthLayout } from "@/shared/components";
import { ApiError } from "@/shared/api/ApiError";
import { forgotPasswordRequest } from "../api/auth.api";
import { forgotPasswordSchema } from "../schemas/auth.schemas";
import { AuthField } from "../components/AuthField";
import { AuthHeading } from "../components/AuthHeading";
import { AuthMessage } from "../components/AuthMessage";
import { AuthSubmitButton } from "../components/AuthSubmitButton";

type Values = { email: string };

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(forgotPasswordSchema) });

  async function submit(values: Values) {
    setServerError(null);
    try { await forgotPasswordRequest(values.email); setSent(true); }
    catch (error) {
      setServerError(error instanceof ApiError && error.status === 429 ? "Too many reset requests. Try again in a few minutes." : "We couldn’t send the reset request. Please try again.");
    }
  }

  return (
    <AuthLayout>
      <AuthHeading title="Reset your password" subtitle="Enter the email address on your account. If it’s active, we’ll send a reset link." />
      {sent ? <AuthMessage tone="success">If an active account exists for this email, a password reset link has been sent.</AuthMessage> : (
        <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
          {serverError && <AuthMessage>{serverError}</AuthMessage>}
          <AuthField label="Email address" type="email" autoComplete="email" registration={register("email")} error={errors.email?.message} />
          <AuthSubmitButton pending={isSubmitting}>Send reset link</AuthSubmitButton>
        </form>
      )}
      <Link to="/login" className="mt-5 block text-center text-[10px] font-semibold text-[#625ad9] no-underline hover:underline">Back to sign in</Link>
    </AuthLayout>
  );
}
