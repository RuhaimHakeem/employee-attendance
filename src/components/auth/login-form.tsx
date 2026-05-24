"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LockKeyhole, Phone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/components/providers/auth-provider";
import { loginSchema, type LoginInput } from "@/validations/auth";

export function LoginForm() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phoneNumber: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginInput) {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        phoneNumber: values.phoneNumber,
        password: values.password,
      }),
    });

    const result = (await response.json()) as { message?: string };

    if (!response.ok) {
      toast.error(result.message ?? "Login failed.");
      return;
    }

    toast.success(result.message ?? "Login successful.");
    await refreshUser();

    const nextPath = new URLSearchParams(window.location.search).get("next");
    router.push(nextPath || "/checkin");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md border-border bg-card/95 shadow-xl">
      <CardHeader className="gap-2 px-6 pt-6 text-center">
        <CardTitle className="text-2xl font-semibold tracking-tight text-foreground">
          Login
        </CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">
          Use your registered phone number to login.
        </p>
      </CardHeader>
      <CardContent className="px-5 pb-5">
        <form
          className="space-y-4"
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="phoneNumber">
              Phone number
            </label>
            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="phoneNumber"
                type="tel"
                autoComplete="tel"
                placeholder="0767860850"
                className="pl-9"
                aria-invalid={Boolean(errors.phoneNumber)}
                aria-describedby={
                  errors.phoneNumber ? "phoneNumber-error" : undefined
                }
                {...register("phoneNumber")}
              />
            </div>
            {errors.phoneNumber ? (
              <p id="phoneNumber-error" className="text-sm text-destructive">
                {errors.phoneNumber.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <LockKeyhole
                className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                className="pl-9"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                {...register("password")}
              />
            </div>
            {errors.password ? (
              <p id="password-error" className="text-sm text-destructive">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <Button
            className="mt-4 h-12 w-full rounded-xl shadow-md transition-all hover:shadow-lg"
            type="submit"
            disabled={isSubmitting}
          >
            <LockKeyhole className="size-4" aria-hidden="true" />
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
