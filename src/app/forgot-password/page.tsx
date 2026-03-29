import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { createPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/server/auth";

export const metadata: Metadata = createPageMetadata({
  title: "Forgot password",
  description: "Reset your PassShieldPro login password with a time-limited email verification code.",
  path: "/forgot-password",
  noIndex: true,
});

export default async function ForgotPasswordPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/vault");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto mb-4 flex w-full max-w-5xl items-center justify-between sm:mb-6">
        <Link href="/" className="btn btn-outline btn-pill text-sm">
          ← Home
        </Link>
        <ThemeToggle />
      </div>
      <div className="mx-auto grid w-full max-w-5xl gap-6 sm:gap-10 lg:grid-cols-[0.9fr,1.1fr]">
        <section className="rounded-3xl border border-(--panel-border) bg-(--panel) p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.32em] text-(--promo-surface) sm:text-sm">Account recovery</p>
          <h1 className="mt-3 text-3xl font-semibold text-(--foreground) sm:mt-4 sm:text-4xl">Reset your login password with an email code.</h1>
          <p className="mt-3 text-sm text-(--soft-text) sm:mt-4 sm:text-base">
            We&apos;ll verify access to the account email first, then let you choose a new login password. Your vault master password remains separate.
          </p>
        </section>
        <section className="theme-panel rounded-3xl p-6 sm:p-8">
          <ForgotPasswordForm />
        </section>
      </div>
    </main>
  );
}
