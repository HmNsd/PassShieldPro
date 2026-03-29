import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { DashboardShell } from "@/components/layout/dashboard-shell";
import { CredentialForm } from "@/components/vault/credential-form";
import { VaultGate } from "@/components/vault/vault-gate";
import { createPageMetadata } from "@/lib/seo";
import { requireUser } from "@/server/auth";
import { getCredentialDetail, getUserSecurityEnvelope } from "@/server/vault";

export const metadata: Metadata = createPageMetadata({
  title: "Edit credential",
  description: "Edit an encrypted credential in your private PassShieldPro vault.",
  path: "/vault",
  noIndex: true,
});

type EditCredentialPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditCredentialPage({ params }: EditCredentialPageProps) {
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
      title="Edit credential"
      description="Update encrypted fields without exposing them to the server in plaintext."
      userEmail={user.email ?? ""}
      actions={
        <Link href={`/vault/${id}`} className="btn btn-outline btn-pill text-sm">
          ← Back
        </Link>
      }
    >
      <VaultGate envelope={envelope}>
        <CredentialForm mode="edit" initialCredential={credential} />
      </VaultGate>
    </DashboardShell>
  );
}
