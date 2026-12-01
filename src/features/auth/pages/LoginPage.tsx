import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { AuthLayout } from "@/shared/components";
import { useAuth } from "@/shared/auth/AuthContext";
import { ApiError } from "@/shared/api/ApiError";
import { loginSchema } from "../schemas/auth.schemas";
import type { LoginInput } from "../types";
import { AuthField } from "../components/AuthField";
import { AuthHeading } from "../components/AuthHeading";
import { AuthMessage } from "../components/AuthMessage";
import { AuthSubmitButton } from "../components/AuthSubmitButton";

export function LoginPage() {
  const { login, status, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const from = (location.state as { from?: string } | null)?.from;
  const destination = user?.role.scope === "platform" ? "/admin" : `/institutions/${user?.institutionId ?? ""}`;
  if (status === "authenticated" && user) return <Navigate to={from?.startsWith("/") ? from : destination} replace />;

  async function submit(input: LoginInput) {
    setServerError(null);
    try {
      const authenticatedUser = await login(input);
      navigate(from?.startsWith("/") ? from : authenticatedUser.role.scope === "platform" ? "/admin" : `/institutions/${authenticatedUser.institutionId}`, { replace: true });
    } catch (error) {
      setServerError(error instanceof ApiError && error.code === "TOO_MANY_REQUESTS"
        ? "Too many sign-in attempts. Wait a few minutes and try again."
        : "The email or password is incorrect. Check your details and try again.");
    }
  }

  return (
    <AuthLayout>
      <AuthHeading title="Welcome back" subtitle="Sign in to continue to your school workspace." />
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        {serverError && <AuthMessage>{serverError}</AuthMessage>}
        <AuthField label="Email address" type="email" autoComplete="username" registration={register("email")} error={errors.email?.message} />
        <AuthField label="Password" type="password" autoComplete="current-password" registration={register("password")} error={errors.password?.message} />
        <div className="flex justify-end"><Link to="/forgot-password" className="text-[10px] font-semibold text-[#625ad9] no-underline hover:underline">Forgot password?</Link></div>
        <AuthSubmitButton pending={isSubmitting}>Sign in</AuthSubmitButton>
      </form>
    </AuthLayout>
  );
}
