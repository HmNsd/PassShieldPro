import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { createPageMetadata } from "@/lib/seo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { SetupMasterForm } from "@/components/vault/setup-master-form";
import { requireUser } from "@/server/auth";
import { getUserSecurityEnvelope } from "@/server/vault";

export const metadata: Metadata = createPageMetadata({
  title: "Set up master password",
  description:
    "Finish vault onboarding by creating the master password that protects your encrypted PassShieldPro vault.",
  path: "/setup-master",
  noIndex: true,
});

export default async function SetupMasterPage() {
  const user = await requireUser();
  const envelope = await getUserSecurityEnvelope(user.id);

  if (envelope) {
    redirect("/vault");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-4 flex items-center justify-between sm:mb-6">
          <Link href="/vault" className="btn btn-outline btn-pill text-sm">
            ← Vault
          </Link>
          <ThemeToggle />
        </div>
        <div className="rounded-3xl border border-(--panel-border) bg-(--panel) p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.32em] text-(--promo-surface) sm:text-sm">Vault setup</p>
          <h1 className="mt-3 text-3xl font-semibold text-(--foreground) sm:mt-4 sm:text-4xl">Finish your secure onboarding.</h1>
          <p className="mt-3 text-sm text-(--soft-text) sm:mt-4 sm:text-base">
            This one-time step generates the encrypted vault key and recovery path for your account.
          </p>
        </div>
        <div className="mt-6 sm:mt-8">
          <SetupMasterForm />
        </div>
      </div>
    </main>
  );
}
