"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState, useTransition } from "react";

import { PasswordInput } from "@/components/ui/password-input";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const registered = searchParams.get("registered");
  const reset = searchParams.get("reset");

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);

        startTransition(async () => {
          const response = await signIn("credentials", {
            email: String(formData.get("email") ?? ""),
            password: String(formData.get("password") ?? ""),
            redirect: false,
          });

          if (response?.error) {
            setError("Invalid email or password.");
            return;
          }

          router.push("/vault");
          router.refresh();
        });
      }}
    >
      {registered ? (
        <div className="theme-success rounded-2xl px-4 py-3 text-sm">
          Account created. Sign in to configure your master password.
        </div>
      ) : null}
      {reset ? (
        <div className="theme-success rounded-2xl px-4 py-3 text-sm">
          Password updated. Sign in with your new login password.
        </div>
      ) : null}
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
        <label htmlFor="login-password" className="block text-sm font-medium theme-title-muted">
          Login password
        </label>
        <PasswordInput
          id="login-password"
          name="password"
          required
          minLength={8}
          className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
          placeholder="Your account password"
        />
      </div>
      {error ? <p className="theme-error text-sm">{error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="btn btn-primary btn-block"
      >
        {isPending ? "Signing in..." : "Sign in"}
      </button>
      <p className="text-sm theme-title-muted">
        Need an account?{" "}
        <Link
          href="/register"
          className="underline underline-offset-4"
        >
          Create one
        </Link>
      </p>
      <p className="text-sm theme-title-muted">
        Forgot your login password?{" "}
        <Link
          href="/forgot-password"
          className="underline underline-offset-4"
        >
          Reset it by email
        </Link>
      </p>
    </form>
  );
}
