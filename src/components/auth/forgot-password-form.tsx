"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { PasswordInput } from "@/components/ui/password-input";
import {
  requestPasswordResetAction,
  resetPasswordWithCodeAction,
} from "@/server/actions";

export function ForgotPasswordForm() {
  const router = useRouter();
  const [requestMessage, setRequestMessage] = useState("");
  const [resetError, setResetError] = useState("");
  const [requestedEmail, setRequestedEmail] = useState("");
  const [debugCode, setDebugCode] = useState("");
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          const email = String(formData.get("email") ?? "");

          startTransition(async () => {
            const result = await requestPasswordResetAction({ email });

            if (!result.success) {
              setRequestMessage(result.error);
              setDebugCode("");
              return;
            }

            setRequestedEmail(email);
            setDebugCode(result.debugCode ?? "");
            setRequestMessage(
              "If that email exists in PassShieldPro, a verification code has been sent.",
            );
          });
        }}
      >
        <div>
          <h2 className="text-xl font-semibold text-(--foreground)">Step 1: Request a verification code</h2>
          <p className="mt-2 text-sm text-(--soft-text)">
            Enter your account email and we&apos;ll send a one-time code you can use to reset your login password.
          </p>
        </div>
        <label className="block space-y-2">
          <span className="text-sm font-medium theme-title-muted">Email</span>
          <input
            name="email"
            type="email"
            required
            defaultValue={requestedEmail}
            className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            placeholder="you@example.com"
          />
        </label>
        {requestMessage ? <p className="text-sm text-(--soft-text)">{requestMessage}</p> : null}
        {debugCode ? (
          <div className="rounded-2xl border border-(--panel-border) bg-(--panel-muted) px-4 py-4 text-sm text-(--foreground)">
            Development reset code: <span className="font-mono font-semibold">{debugCode}</span>
          </div>
        ) : null}
        <button
          type="submit"
          disabled={isPending}
          className="btn btn-primary btn-block"
        >
          {isPending ? "Sending code..." : "Send verification code"}
        </button>
      </form>

      <form
        className="space-y-5 rounded-3xl border border-(--panel-border) bg-(--panel-muted) p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);

          startTransition(async () => {
            const result = await resetPasswordWithCodeAction({
              email: String(formData.get("resetEmail") ?? ""),
              code: String(formData.get("code") ?? ""),
              newPassword: String(formData.get("newPassword") ?? ""),
              confirmPassword: String(formData.get("confirmPassword") ?? ""),
            });

            if (!result.success) {
              setResetError(result.error);
              return;
            }

            router.push("/login?reset=1");
            router.refresh();
          });
        }}
      >
        <div>
          <h2 className="text-xl font-semibold text-(--foreground)">Step 2: Verify and set a new password</h2>
          <p className="mt-2 text-sm text-(--soft-text)">
            Use the code from your email, then choose a new login password.
          </p>
        </div>
        <label className="block space-y-2">
          <span className="text-sm font-medium theme-title-muted">Email</span>
          <input
            name="resetEmail"
            type="email"
            required
            defaultValue={requestedEmail}
            className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            placeholder="you@example.com"
          />
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-medium theme-title-muted">Verification code</span>
          <input
            name="code"
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            minLength={6}
            maxLength={6}
            required
            className="theme-input w-full rounded-2xl px-4 py-3 font-mono tracking-[0.35em] outline-none focus:border-[color:var(--brand)]"
            placeholder="123456"
          />
        </label>
        <div className="space-y-2">
          <label htmlFor="forgot-password-new-password" className="block text-sm font-medium theme-title-muted">
            New login password
          </label>
          <PasswordInput
            id="forgot-password-new-password"
            name="newPassword"
            required
            minLength={8}
            className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            placeholder="At least 8 characters"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="forgot-password-confirm-password" className="block text-sm font-medium theme-title-muted">
            Confirm new password
          </label>
          <PasswordInput
            id="forgot-password-confirm-password"
            name="confirmPassword"
            required
            minLength={8}
            className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            placeholder="Repeat your new password"
          />
        </div>
        {resetError ? <p className="theme-error text-sm">{resetError}</p> : null}
        <button
          type="submit"
          disabled={isPending}
          className="btn btn-primary btn-block"
        >
          {isPending ? "Updating password..." : "Reset password"}
        </button>
      </form>

      <p className="text-sm theme-title-muted">
        Remembered it?{" "}
        <Link href="/login" className="underline underline-offset-4">
          Return to sign in
        </Link>
      </p>
    </div>
  );
}
