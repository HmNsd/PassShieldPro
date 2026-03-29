import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CredentialList } from "@/components/vault/credential-list";
import { PasswordRotationAlert } from "@/components/vault/password-rotation-alert";
import { VaultGate } from "@/components/vault/vault-gate";
import { createPageMetadata } from "@/lib/seo";
import { requireUser } from "@/server/auth";
import {
  getCredentialList,
  getPasswordRotationSummary,
  getUserSecurityEnvelope,
} from "@/server/vault";

export const metadata: Metadata = createPageMetadata({
  title: "Your vault",
  description: "Browse and manage encrypted credentials in your private PassShieldPro vault.",
  path: "/vault",
  noIndex: true,
});

type VaultPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function VaultPage({ searchParams }: VaultPageProps) {
  const user = await requireUser();
  const params = await searchParams;
  const envelope = await getUserSecurityEnvelope(user.id);

  if (!envelope) {
    redirect("/setup-master");
  }

  const query = params.q?.trim() ?? "";
  const credentials = await getCredentialList(user.id, query);
  const rotationSummary = getPasswordRotationSummary(credentials);

  return (
    <DashboardShell
      title="Your vault"
      description="Search metadata instantly, then unlock the current tab to reveal and manage encrypted secrets."
      userEmail={user.email ?? ""}
      actions={
        <>
          <Link href="/generator" className="btn btn-hero btn-pill">
            Generator
          </Link>
          <Link href="/vault/new" className="btn btn-primary btn-pill">
            Add credential
          </Link>
        </>
      }
    >
      <VaultGate envelope={envelope}>
        <PasswordRotationAlert summary={rotationSummary} />
        <section className="theme-panel rounded-[1.75rem] p-6">
          <form className="flex flex-col gap-3 md:flex-row">
            <input
              name="q"
              defaultValue={query}
              type="search"
              placeholder="Search by site URL, host, or display name"
              className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            />
            <button type="submit" className="btn btn-secondary">
              Search
            </button>
          </form>
        </section>
        <CredentialList credentials={credentials} query={query} />
      </VaultGate>
    </DashboardShell>
  );
}
