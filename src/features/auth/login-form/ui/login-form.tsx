"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { useSessionStore } from "@/entities/session";
import { ApiError } from "@/shared/api";
import { Button, Input, Label } from "@/shared/ui";

import { useLoginMutation } from "../api/use-login-mutation";
import { loginSchema, type LoginFormValues } from "../model/schema";

export function LoginForm() {
  const router = useRouter();
  const loginMutation = useLoginMutation();
  const status = useSessionStore((state) => state.status);
  const available = status === "unauthenticated";

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "demo@example.com", password: "password123" },
  });

  const onSubmit = handleSubmit((values) => {
    if (!available || loginMutation.isPending) return;
    loginMutation.mutate(
      { ...values },
      {
        onSuccess: () => router.push("/todos"),
      },
    );
  });

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          disabled={!available || loginMutation.isPending}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
          {...register("email")}
        />
        {errors.email && (
          <p id="email-error" role="alert" className="text-xs text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          disabled={!available || loginMutation.isPending}
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? "password-error" : undefined}
          {...register("password")}
        />
        {errors.password && (
          <p id="password-error" role="alert" className="text-xs text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      {loginMutation.isError && (
        <p role="alert" className="text-xs text-red-600">
          {loginMutation.error instanceof ApiError
            ? loginMutation.error.message
            : "Something went wrong. Please try again."}
        </p>
      )}

      <Button type="submit" disabled={!available || loginMutation.isPending}>
        {loginMutation.isPending ? "Signing in..." : "Sign in"}
      </Button>

      <p className="text-center text-xs text-neutral-500">
        Demo credentials are pre-filled — just press Sign in.
      </p>
    </form>
  );
}
