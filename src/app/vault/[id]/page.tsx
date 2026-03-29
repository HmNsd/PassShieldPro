import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CredentialDetailCard } from "@/components/vault/credential-detail-card";
import { VaultGate } from "@/components/vault/vault-gate";
import { createPageMetadata } from "@/lib/seo";
import { requireUser } from "@/server/auth";
import { getCredentialDetail, getUserSecurityEnvelope } from "@/server/vault";

export const metadata: Metadata = createPageMetadata({
  title: "Credential details",
  description: "Review a saved encrypted credential inside your private PassShieldPro vault.",
  path: "/vault",
  noIndex: true,
});

type CredentialDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function CredentialDetailPage({ params }: CredentialDetailPageProps) {
  const user = await requireUser();
  const envelope = await getUserSecurityEnvelope(user.id);

  if (!envelope) {
    redirect("/setup-master");
  }

  const { id } = await params;
  const credential = await getCredentialDetail(user.id, id);

  if (!credential) {
    notFound();
  }

  return (
    <DashboardShell
      title="Credential details"
      description="Reveal only what you need in this session, and keep everything else encrypted at rest."
      userEmail={user.email ?? ""}
      actions={
        <Link href="/vault" className="btn btn-outline btn-pill text-sm">
          ← Vault
        </Link>
      }
    >
      <VaultGate envelope={envelope}>
        <CredentialDetailCard credential={credential} />
      </VaultGate>
    </DashboardShell>
  );
}
