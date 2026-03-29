"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { useVault } from "@/components/providers/app-providers";
import { PasswordGeneratorPanel } from "@/components/vault/password-generator-panel";
import { decryptField, encryptField } from "@/lib/crypto";
import { createCredentialAction, updateCredentialAction } from "@/server/actions";
import type { CredentialDetail } from "@/types";

type CredentialFormProps = {
  mode: "create" | "edit";
  initialCredential?: CredentialDetail;
};

export function CredentialForm({ mode, initialCredential }: CredentialFormProps) {
  const router = useRouter();
  const { vaultKey } = useVault();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [isPending, startTransition] = useTransition();
  const [siteUrl, setSiteUrl] = useState(initialCredential?.siteUrl ?? "");
  const [displayName, setDisplayName] = useState(initialCredential?.displayName ?? "");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (!vaultKey || !initialCredential) return;
    let active = true;

    (async () => {
      const [nextUsername, nextPassword, nextHint] = await Promise.all([
        decryptField({ cipherText: initialCredential.encryptedUsername, iv: initialCredential.usernameIv }, vaultKey),
        decryptField({ cipherText: initialCredential.encryptedPassword, iv: initialCredential.passwordIv }, vaultKey),
        initialCredential.encryptedHint && initialCredential.hintIv
          ? decryptField({ cipherText: initialCredential.encryptedHint, iv: initialCredential.hintIv }, vaultKey)
          : Promise.resolve(""),
      ]);

      if (!active) return;
      setUsername(nextUsername);
      setPassword(nextPassword);
      setHint(nextHint);
    })().catch(() => {
      if (active) setError("We could not decrypt this credential in the current tab.");
    });

    return () => { active = false; };
  }, [initialCredential, vaultKey]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr,0.9fr]">
      <form
        className="rounded-3xl border border-(--panel-border) bg-(--panel) p-5 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!vaultKey) {
            setError("Unlock the vault before saving credentials.");
            return;
          }

          startTransition(async () => {
            const encryptedUsername = await encryptField(username, vaultKey);
            const encryptedPassword = await encryptField(password, vaultKey);
            const encryptedHint = hint ? await encryptField(hint, vaultKey) : null;

            const result = mode === "create"
              ? await createCredentialAction({ siteUrl, displayName, username: encryptedUsername, password: encryptedPassword, hint: encryptedHint })
              : await updateCredentialAction({ id: initialCredential!.id, siteUrl, displayName, username: encryptedUsername, password: encryptedPassword, hint: encryptedHint });

            if (!result.success) {
              setError(result.error);
              return;
            }

            setStatus(mode === "create" ? "Credential saved." : "Credential updated.");
            router.push(result.id ? `/vault/${result.id}` : "/vault");
            router.refresh();
          });
        }}
      >
        <div>
          <h2 className="text-2xl font-semibold text-(--foreground)">
            {mode === "create" ? "Add a new credential" : "Edit credential"}
          </h2>
          <p className="mt-2 text-sm text-(--soft-text)">
            Secret fields are encrypted in your browser before they reach the server.
          </p>
        </div>
        <div className="mt-6 grid gap-5">
          <label className="block space-y-2">
            <span className="text-sm font-medium text-(--quiet-text)">Website URL</span>
            <input
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              type="text"
              required
              placeholder="https://github.com"
              className="theme-input w-full rounded-2xl px-4 py-3 outline-none"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-(--quiet-text)">Display name</span>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              type="text"
              placeholder="Personal GitHub"
              className="theme-input w-full rounded-2xl px-4 py-3 outline-none"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-(--quiet-text)">Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              type="text"
              placeholder="username or email"
              className="theme-input w-full rounded-2xl px-4 py-3 outline-none"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-(--quiet-text)">Password</span>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="text"
              required
              placeholder="Vault password"
              className="theme-input w-full rounded-2xl px-4 py-3 font-mono outline-none"
            />
          </label>
          <label className="block space-y-2">
            <span className="text-sm font-medium text-(--quiet-text)">Hint</span>
            <textarea
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              rows={3}
              placeholder="A private reminder that helps you identify this login."
              className="theme-input w-full rounded-2xl px-4 py-3 outline-none"
            />
          </label>
          {error ? <p className="text-sm text-(--error-text)">{error}</p> : null}
          {status ? <p className="text-sm text-(--success-text)">{status}</p> : null}
          <button type="submit" disabled={isPending} className="btn btn-primary">
            {isPending ? "Saving..." : mode === "create" ? "Save credential" : "Update credential"}
          </button>
        </div>
      </form>
      <PasswordGeneratorPanel
        initialPassword={password}
        onUsePassword={(nextPassword) => {
          setPassword(nextPassword);
          setStatus("Generated password inserted into the form.");
        }}
      />
    </div>
  );
}
