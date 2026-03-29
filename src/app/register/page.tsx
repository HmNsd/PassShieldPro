import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { RegisterForm } from "@/components/auth/register-form";
import { createPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/server/auth";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata: Metadata = createPageMetadata({
  title: "Create account",
  description:
    "Create a PassShieldPro account and finish your secure password-vault setup after sign-in.",
  path: "/register",
  noIndex: true,
});

export default async function RegisterPage() {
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
          <p className="text-xs uppercase tracking-[0.32em] text-(--promo-surface) sm:text-sm">Create account</p>
          <h1 className="mt-3 text-3xl font-semibold text-(--foreground) sm:mt-4 sm:text-4xl">Start with your login identity.</h1>
          <p className="mt-3 text-sm text-(--soft-text) sm:mt-4 sm:text-base">
            You&apos;ll create the vault master password after signing in, so your encryption key never needs to touch the auth flow.
          </p>
        </section>
        <section className="theme-panel rounded-3xl p-6 sm:p-8">
          <RegisterForm />
        </section>
      </div>
    </main>
  );
}
