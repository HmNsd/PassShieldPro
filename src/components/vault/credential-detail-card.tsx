"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { useVault } from "@/components/providers/app-providers";
import { decryptField } from "@/lib/crypto";
import { formatDate } from "@/lib/utils";
import { deleteCredentialAction, logVaultEventAction } from "@/server/actions";
import type { CredentialDetail } from "@/types";

type CredentialDetailCardProps = {
  credential: CredentialDetail;
};

export function CredentialDetailCard({ credential }: CredentialDetailCardProps) {
  const router = useRouter();
  const { vaultKey } = useVault();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [hint, setHint] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!vaultKey) return;
    let active = true;

    (async () => {
      const [nextUsername, nextPassword, nextHint] = await Promise.all([
        decryptField({ cipherText: credential.encryptedUsername, iv: credential.usernameIv }, vaultKey),
        decryptField({ cipherText: credential.encryptedPassword, iv: credential.passwordIv }, vaultKey),
        credential.encryptedHint && credential.hintIv
          ? decryptField({ cipherText: credential.encryptedHint, iv: credential.hintIv }, vaultKey)
          : Promise.resolve(""),
      ]);

      if (!active) return;
      setUsername(nextUsername);
      setPassword(nextPassword);
      setHint(nextHint);
    })();

    return () => { active = false; };
  }, [credential, vaultKey]);

  async function copyValue(label: string, value: string) {
    if (!value) return;
    await navigator.clipboard.writeText(value);
    setStatus(`${label} copied.`);
    await logVaultEventAction("COPIED", credential.id);
  }

  return (
    <div className="rounded-3xl border border-(--panel-border) bg-(--panel) p-5 sm:p-6">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-(--quiet-text)">{credential.siteHost}</p>
          <h2 className="mt-2 text-3xl font-semibold text-(--foreground)">
            {credential.displayName || credential.siteUrl}
          </h2>
          <a
            href={credential.siteUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex text-sm text-(--muted) underline underline-offset-4"
          >
            {credential.siteUrl}
          </a>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/vault/${credential.id}/edit`} className="btn btn-outline btn-pill">
            Edit
          </Link>
          <button
            type="button"
            onClick={() => {
              if (!confirm("Delete this credential permanently?")) return;
              startTransition(async () => {
                const result = await deleteCredentialAction(credential.id);
                if (result.success) {
                  router.push("/vault");
                  router.refresh();
                } else {
                  setStatus(result.error);
                }
              });
            }}
            className="btn btn-danger btn-pill"
          >
            {isPending ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>

      {credential.passwordRotationDue ? (
        <div className="mt-6 rounded-2xl border border-(--promo-surface) bg-(--promo-surface)/10 p-5">
          <p className="text-sm font-semibold text-(--foreground)">
            This password is {credential.passwordAgeDays} days old.
          </p>
          <p className="mt-2 text-sm leading-7 text-(--soft-text)">
            Passwords older than 90 days should be rotated. Update this credential and save a newly generated password.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={`/vault/${credential.id}/edit`} className="btn btn-primary btn-pill">
              Change password
            </Link>
            <Link href="/generator" className="btn btn-outline btn-pill">
              Open generator
            </Link>
          </div>
        </div>
      ) : null}

      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-(--panel-border) bg-(--panel-muted) p-5">
          <dt className="text-sm font-medium text-(--quiet-text)">Username</dt>
          <dd className="mt-2 break-all text-lg text-(--foreground)">{username || "Not saved"}</dd>
          <button
            type="button"
            onClick={() => copyValue("Username", username)}
            className="mt-3 text-sm font-medium text-(--muted) underline underline-offset-4"
          >
            Copy username
          </button>
        </div>
        <div className="rounded-2xl border border-(--panel-border) bg-(--panel-muted) p-5">
          <dt className="text-sm font-medium text-(--quiet-text)">Password</dt>
          <dd className="mt-2 break-all font-mono text-lg text-(--foreground)">
            {showPassword ? password : "•".repeat(Math.max(password.length, 12))}
          </dd>
          <div className="mt-3 flex gap-4 text-sm font-medium text-(--muted)">
            <button
              type="button"
              onClick={async () => {
                setShowPassword((c) => !c);
                await logVaultEventAction("REVEALED", credential.id);
              }}
              className="underline underline-offset-4"
            >
              {showPassword ? "Hide" : "Reveal"}
            </button>
            <button
              type="button"
              onClick={() => copyValue("Password", password)}
              className="underline underline-offset-4"
            >
              Copy
            </button>
          </div>
        </div>
        <div className="rounded-2xl border border-(--panel-border) bg-(--panel-muted) p-5 sm:col-span-2">
          <dt className="text-sm font-medium text-(--quiet-text)">Hint</dt>
          <dd className="mt-2 whitespace-pre-wrap text-(--soft-text)">{hint || "No hint saved."}</dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-(--quiet-text)">
        <span>Created {formatDate(credential.createdAt)}</span>
        <span>Updated {formatDate(credential.updatedAt)}</span>
        <span>Password age {credential.passwordAgeDays} days</span>
        {status ? <span className="text-(--success-text)">{status}</span> : null}
      </div>
    </div>
  );
}
