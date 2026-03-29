"use client";

import { useState, useTransition } from "react";
import { signOut } from "next-auth/react";

import { useVault } from "@/components/providers/app-providers";
import { PasswordInput } from "@/components/ui/password-input";
import {
  createMasterPasswordRewrap,
  createRecoveryKeyRewrap,
  derivePasswordVerifier,
} from "@/lib/crypto";
import { changeLoginPasswordAction, regenerateRecoveryKeyAction, updateMasterPasswordWrapAction } from "@/server/actions";
import type { SecurityEnvelope } from "@/types";

type SecuritySettingsPanelProps = {
  envelope: SecurityEnvelope;
};

export function SecuritySettingsPanel({ envelope }: SecuritySettingsPanelProps) {
  const { vaultKey } = useVault();
  const [loginMessage, setLoginMessage] = useState("");
  const [masterMessage, setMasterMessage] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-(--panel-border) bg-(--panel) p-5 sm:p-6">
        <h2 className="text-2xl font-semibold text-(--foreground)">Change login password</h2>
        <form
          className="mt-6 grid gap-4 md:grid-cols-3"
          onSubmit={(event) => {
            event.preventDefault();
            const formData = new FormData(event.currentTarget);
            startTransition(async () => {
              const result = await changeLoginPasswordAction({
                currentPassword: String(formData.get("currentPassword") ?? ""),
                newPassword: String(formData.get("newPassword") ?? ""),
                confirmPassword: String(formData.get("confirmPassword") ?? ""),
              });

              if (!result.success) {
                setLoginMessage(result.error);
                return;
              }

              setLoginMessage("Login password updated. Please sign in again.");
              await signOut({ redirect: false });
              window.location.assign("/login");
            });
          }}
        >
          <PasswordInput id="security-current-login-password" name="currentPassword" required placeholder="Current login password" className="theme-input rounded-2xl px-4 py-3 outline-none" />
          <PasswordInput id="security-new-login-password" name="newPassword" required minLength={8} placeholder="New login password" className="theme-input rounded-2xl px-4 py-3 outline-none" />
          <PasswordInput id="security-confirm-login-password" name="confirmPassword" required minLength={8} placeholder="Confirm new password" className="theme-input rounded-2xl px-4 py-3 outline-none" />
          <button type="submit" disabled={isPending} className="btn btn-primary md:col-span-3 md:w-fit">
            Save login password
          </button>
        </form>
        {loginMessage ? <p className="mt-3 text-sm text-(--soft-text)">{loginMessage}</p> : null}
      </section>

      <section className="rounded-3xl border border-(--panel-border) bg-(--panel) p-5 sm:p-6">
        <h2 className="text-2xl font-semibold text-(--foreground)">Change master password</h2>
        <p className="mt-2 text-sm text-(--soft-text)">Your vault must be unlocked in this tab to re-wrap the vault key.</p>
        <form
          className="mt-6 grid gap-4 md:grid-cols-[1fr,1fr,auto]"
          onSubmit={(event) => {
            event.preventDefault();
            if (!vaultKey) {
              setMasterMessage("Unlock your vault first, then return to this form.");
              return;
            }
            const formData = new FormData(event.currentTarget);
            const currentMasterPassword = String(formData.get("currentMasterPassword") ?? "");
            const newMasterPassword = String(formData.get("newMasterPassword") ?? "");
            const confirmMasterPassword = String(formData.get("confirmMasterPassword") ?? "");
            if (newMasterPassword !== confirmMasterPassword) {
              setMasterMessage("New master passwords do not match.");
              return;
            }
            startTransition(async () => {
              const currentMasterPasswordVerifierHash = await derivePasswordVerifier(
                currentMasterPassword,
                envelope.masterPasswordVerifierSalt,
              );
              const nextWrap = await createMasterPasswordRewrap(newMasterPassword, vaultKey);
              const secureResult = await updateMasterPasswordWrapAction({
                ...nextWrap,
                currentMasterPasswordVerifierHash,
              });
              setMasterMessage(
                secureResult.success
                  ? "Master password updated for future unlocks."
                  : secureResult.error,
              );
            });
          }}
        >
          <PasswordInput id="security-current-master-password" name="currentMasterPassword" required minLength={10} placeholder="Current master password" className="theme-input rounded-2xl px-4 py-3 outline-none" />
          <PasswordInput id="security-new-master-password" name="newMasterPassword" required minLength={10} placeholder="New master password" className="theme-input rounded-2xl px-4 py-3 outline-none" />
          <PasswordInput id="security-confirm-master-password" name="confirmMasterPassword" required minLength={10} placeholder="Confirm new master password" className="theme-input rounded-2xl px-4 py-3 outline-none" />
          <button type="submit" disabled={isPending} className="btn btn-primary">
            Update master password
          </button>
        </form>
        {masterMessage ? <p className="mt-3 text-sm text-(--soft-text)">{masterMessage}</p> : null}
      </section>

      <section className="rounded-3xl border border-(--panel-border) bg-(--panel) p-5 sm:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-(--foreground)">Regenerate recovery key</h2>
            <p className="mt-2 text-sm text-(--soft-text)">Create a fresh recovery key and replace the old one immediately.</p>
          </div>
          <div className="text-xs uppercase tracking-[0.24em] text-(--quiet-text)">
            Iterations {envelope.recoveryKeyIterations.toLocaleString()}
          </div>
        </div>
        <button
          type="button"
          disabled={isPending || !vaultKey}
          onClick={() => {
            if (!vaultKey) {
              setRecoveryMessage("Unlock your vault first, then regenerate the recovery key.");
              return;
            }
            startTransition(async () => {
              const nextRecovery = await createRecoveryKeyRewrap(vaultKey);
              const result = await regenerateRecoveryKeyAction(nextRecovery);
              if (!result.success) {
                setRecoveryMessage(result.error);
                return;
              }
              setRecoveryKey(nextRecovery.recoveryKey);
              setRecoveryMessage("A new recovery key has been generated. Save it now.");
            });
          }}
          className="btn btn-primary mt-6"
        >
          Generate new recovery key
        </button>
        {recoveryKey ? (
          <div className="mt-5 rounded-2xl border border-(--panel-border) bg-(--panel-muted) px-4 py-5 font-mono text-lg text-(--accent)">
            {recoveryKey}
          </div>
        ) : null}
        {recoveryMessage ? <p className="mt-3 text-sm text-(--soft-text)">{recoveryMessage}</p> : null}
      </section>
    </div>
  );
}
