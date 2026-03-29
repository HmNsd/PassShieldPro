import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { SecuritySettingsPanel } from "@/components/vault/security-settings-panel";
import { VaultGate } from "@/components/vault/vault-gate";
import { createPageMetadata } from "@/lib/seo";
import { requireUser } from "@/server/auth";
import { getUserSecurityEnvelope } from "@/server/vault";

export const metadata: Metadata = createPageMetadata({
  title: "Security settings",
  description: "Manage private security settings for your PassShieldPro vault and account.",
  path: "/settings/security",
  noIndex: true,
});

export default async function SecuritySettingsPage() {
  const user = await requireUser();
  const envelope = await getUserSecurityEnvelope(user.id);

  if (!envelope) {
    redirect("/setup-master");
  }

  return (
    <DashboardShell
      title="Security settings"
      description="Rotate account credentials, change the vault master password, and manage your recovery path."
      userEmail={user.email ?? ""}
      actions={
        <Link href="/vault" className="btn btn-outline btn-pill text-sm">
          ← Vault
        </Link>
      }
    >
      <VaultGate envelope={envelope}>
        <SecuritySettingsPanel envelope={envelope} />
      </VaultGate>
    </DashboardShell>
  );
}
