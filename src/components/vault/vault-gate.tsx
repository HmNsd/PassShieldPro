"use client";

import { useState, useTransition } from "react";

import { PasswordInput } from "@/components/ui/password-input";
import { unlockVaultWithMasterPassword } from "@/lib/crypto";
import type { SecurityEnvelope } from "@/types";
import { useVault } from "@/components/providers/app-providers";

type VaultGateProps = {
  envelope: SecurityEnvelope;
  children: React.ReactNode;
};

export function VaultGate({ envelope, children }: VaultGateProps) {
  const { vaultKey, setVaultKey } = useVault();
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  if (vaultKey) {
    return <>{children}</>;
  }

  return (
    <section className="theme-panel rounded-[2rem] p-8">
      <h2 className="text-2xl font-semibold text-[color:var(--foreground)]">Unlock your vault</h2>
      <p className="mt-3 max-w-xl theme-soft">
        Your login session is active, but secrets stay encrypted until you enter the master password in this tab.
      </p>
      <form
        className="mt-8 max-w-lg space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);

          startTransition(async () => {
            try {
              const key = await unlockVaultWithMasterPassword(
                String(formData.get("masterPassword") ?? ""),
                envelope,
              );
              setVaultKey(key);
              setError("");
            } catch {
              setError("That master password could not unlock your vault.");
            }
          });
        }}
      >
        <div className="space-y-2">
          <label htmlFor="vault-master-password" className="block text-sm font-medium theme-title-muted">
            Master password
          </label>
          <PasswordInput
            id="vault-master-password"
            name="masterPassword"
            required
            className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            placeholder="Enter your vault master password"
          />
        </div>
        {error ? <p className="theme-error text-sm">{error}</p> : null}
        <button
          type="submit"
          disabled={isPending}
          className="btn btn-secondary"
        >
          {isPending ? "Unlocking..." : "Unlock vault"}
        </button>
      </form>
    </section>
  );
}
