"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { PasswordInput } from "@/components/ui/password-input";
import { registerUserAction } from "@/server/actions";

export function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);

        startTransition(async () => {
          const result = await registerUserAction({
            email: String(formData.get("email") ?? ""),
            password: String(formData.get("password") ?? ""),
            confirmPassword: String(formData.get("confirmPassword") ?? ""),
          });

          if (!result.success) {
            setError(result.error);
            return;
          }

          router.push("/login?registered=1");
        });
      }}
    >
      <label className="block space-y-2">
        <span className="text-sm font-medium theme-title-muted">Email</span>
        <input
          name="email"
          type="email"
          required
          className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
          placeholder="you@example.com"
        />
      </label>
      <div className="space-y-2">
        <label htmlFor="register-password" className="block text-sm font-medium theme-title-muted">
          Login password
        </label>
        <PasswordInput
          id="register-password"
          name="password"
          required
          minLength={8}
          className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
          placeholder="At least 8 characters"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="register-confirm-password" className="block text-sm font-medium theme-title-muted">
          Confirm password
        </label>
        <PasswordInput
          id="register-confirm-password"
          name="confirmPassword"
          required
          minLength={8}
          className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
          placeholder="Repeat your password"
        />
      </div>
      {error ? <p className="theme-error text-sm">{error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="btn btn-primary btn-block"
      >
        {isPending ? "Creating account..." : "Create account"}
      </button>
      <p className="text-sm theme-title-muted">
        Already have an account?{" "}
        <Link href="/login" className="underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </form>
  );
}
