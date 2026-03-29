import type { Metadata } from "next";
import Link from "next/link";

import { createPageMetadata } from "@/lib/seo";
import { PasswordGeneratorPanel } from "@/components/vault/password-generator-panel";
import { getCurrentUser } from "@/server/auth";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export const metadata: Metadata = createPageMetadata({
  title: "Password generator",
  description:
    "Generate strong passwords instantly with length, symbol, number, and ambiguity controls, then save them in PassShieldPro when you are ready.",
  path: "/generator",
  keywords: [
    "online password generator",
    "strong password generator",
    "random password creator",
    "secure password generator tool",
  ],
});

export default async function GeneratorPage() {
  const user = await getCurrentUser();

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-4 flex items-center justify-between sm:mb-6">
          <Link href="/" className="btn btn-outline btn-pill text-sm">
            ← Home
          </Link>
          <ThemeToggle />
        </div>
        <div className="rounded-3xl border border-(--panel-border) bg-(--panel) p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.32em] text-(--promo-surface) sm:text-sm">Generator</p>
          <h1 className="mt-3 text-3xl font-semibold text-(--foreground) sm:mt-4 sm:text-4xl">Create strong passwords on demand.</h1>
          <p className="mt-3 text-sm text-(--soft-text) sm:mt-4 sm:text-base">
            Use this page as a standalone generator or jump back into the vault flow when you&apos;re ready to save a credential.
          </p>
          <div className="mt-5 sm:mt-6">
            <a
              href={user ? "/vault/new" : "/register"}
              className="btn btn-primary btn-pill"
            >
              {user ? "Back to vault" : "Create account"}
            </a>
          </div>
        </div>
        <div className="mt-6 sm:mt-8">
          <PasswordGeneratorPanel />
        </div>
      </div>
    </main>
  );
}
