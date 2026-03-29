"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { PasswordInput } from "@/components/ui/password-input";
import { createSecurityEnvelope } from "@/lib/crypto";
import { setupMasterPasswordAction } from "@/server/actions";
import { useVault } from "@/components/providers/app-providers";
import type { SecuritySetupInput } from "@/types";

type PendingSetup = {
  envelope: SecuritySetupInput;
  recoveryKey: string;
  vaultKey: CryptoKey;
};

export function SetupMasterForm() {
  const router = useRouter();
  const { setVaultKey } = useVault();
  const [error, setError] = useState("");
  const [pendingSetup, setPendingSetup] = useState<PendingSetup | null>(null);
  const [hasAcknowledged, setHasAcknowledged] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (pendingSetup) {
    return (
      <div className="theme-panel rounded-[2rem] p-8">
        <p className="text-sm uppercase tracking-[0.28em] text-[color:var(--promo-ink)]">Save this recovery key now</p>
        <div className="theme-inverse mt-4 rounded-2xl px-4 py-5 font-mono text-lg text-[color:var(--promo-surface)]">
          {pendingSetup.recoveryKey}
        </div>
        <label className="mt-6 flex items-start gap-3 text-sm theme-soft">
          <input
            type="checkbox"
            checked={hasAcknowledged}
            onChange={(event) => setHasAcknowledged(event.target.checked)}
            className="mt-1"
            style={{ accentColor: "var(--control-accent)" }}
          />
          <span>I have stored this recovery key somewhere safe. If I lose both this and my master password, my vault is unrecoverable.</span>
        </label>
        {error ? <p className="theme-error mt-4 text-sm">{error}</p> : null}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!hasAcknowledged || isPending}
            onClick={() => {
              startTransition(async () => {
                const result = await setupMasterPasswordAction(pendingSetup.envelope);

                if (!result.success) {
                  setError(result.error);
                  return;
                }

                setVaultKey(pendingSetup.vaultKey);
                router.push("/vault");
                router.refresh();
              });
            }}
            className="btn btn-secondary"
          >
            {isPending ? "Finalizing setup..." : "Continue to vault"}
          </button>
          <Link
            href="/settings/security"
            className="btn btn-outline"
          >
            Open security settings
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      className="theme-panel rounded-[2rem] p-8"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const masterPassword = String(formData.get("masterPassword") ?? "");
        const confirmMasterPassword = String(formData.get("confirmMasterPassword") ?? "");

        if (masterPassword.length < 10) {
          setError("Use a master password with at least 10 characters.");
          return;
        }

        if (masterPassword !== confirmMasterPassword) {
          setError("Master passwords do not match.");
          return;
        }

        startTransition(async () => {
          const { envelope, recoveryKey: nextRecoveryKey, vaultKey } =
            await createSecurityEnvelope(masterPassword);
          setPendingSetup({
            envelope,
            recoveryKey: nextRecoveryKey,
            vaultKey,
          });
          setHasAcknowledged(false);
          setError("");
        });
      }}
    >
      <div className="max-w-2xl">
        <h2 className="text-3xl font-semibold text-[color:var(--foreground)]">Create your vault master password</h2>
        <p className="mt-3 theme-soft">
          This password never leaves your browser. It unlocks the encrypted vault key used to protect your saved credentials.
        </p>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="setup-master-password" className="block text-sm font-medium theme-title-muted">
            Master password
          </label>
          <PasswordInput
            id="setup-master-password"
            name="masterPassword"
            required
            minLength={10}
            className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            placeholder="Strong passphrase"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="setup-master-confirm-password" className="block text-sm font-medium theme-title-muted">
            Confirm master password
          </label>
          <PasswordInput
            id="setup-master-confirm-password"
            name="confirmMasterPassword"
            required
            minLength={10}
            className="theme-input w-full rounded-2xl px-4 py-3 outline-none focus:border-[color:var(--brand)]"
            placeholder="Repeat the passphrase"
          />
        </div>
      </div>
      <div className="theme-panel-muted mt-6 rounded-2xl p-5 text-sm theme-soft">
        Your login password signs you in. Your master password unlocks your vault. Keep them separate.
      </div>
      {error ? <p className="theme-error mt-4 text-sm">{error}</p> : null}
      <button
        type="submit"
        disabled={isPending}
        className="btn btn-secondary mt-6"
      >
        {isPending ? "Preparing vault..." : "Create encrypted vault"}
      </button>
    </form>
  );
}
