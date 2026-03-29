import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { createPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/server/auth";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata: Metadata = createPageMetadata({
  title: "Login",
  description: "Sign in to your PassShieldPro account to access your secure password vault.",
  path: "/login",
  noIndex: true,
});

export default async function LoginPage() {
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
          <p className="text-xs uppercase tracking-[0.32em] text-(--promo-surface) sm:text-sm">Welcome back</p>
          <h1 className="mt-3 text-3xl font-semibold text-(--foreground) sm:mt-4 sm:text-4xl">Sign in, then unlock your vault.</h1>
          <p className="mt-3 text-sm text-(--hero-muted) sm:mt-4 sm:text-base">
            Authentication gets you into the app. Your master password still protects every secret in the current tab.
          </p>
        </section>
        <section className="theme-panel rounded-3xl p-6 sm:p-8">
          <LoginForm />
        </section>
      </div>
    </main>
  );
}
