import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CredentialForm } from "@/components/vault/credential-form";
import { VaultGate } from "@/components/vault/vault-gate";
import { createPageMetadata } from "@/lib/seo";
import { requireUser } from "@/server/auth";
import { getUserSecurityEnvelope } from "@/server/vault";

export const metadata: Metadata = createPageMetadata({
  title: "Create credential",
  description: "Create a new encrypted credential inside your private PassShieldPro vault.",
  path: "/vault/new",
  noIndex: true,
});

export default async function NewCredentialPage() {
  const user = await requireUser();
  const envelope = await getUserSecurityEnvelope(user.id);

  if (!envelope) {
    redirect("/setup-master");
  }

  return (
    <DashboardShell
      title="Create credential"
      description="Generate a strong password, encrypt it in the browser, and save the login safely into your vault."
      userEmail={user.email ?? ""}
      actions={
        <Link href="/vault" className="btn btn-outline btn-pill text-sm">
          ← Vault
        </Link>
      }
    >
      <VaultGate envelope={envelope}>
        <CredentialForm mode="create" />
      </VaultGate>
    </DashboardShell>
  );
}
