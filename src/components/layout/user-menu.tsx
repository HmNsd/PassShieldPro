"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useVault } from "@/components/providers/app-providers";

type UserMenuProps = {
  email: string;
};

export function UserMenu({ email }: UserMenuProps) {
  const { clearVaultKey } = useVault();
  const router = useRouter();

  async function handleLogout() {
    clearVaultKey();
    await signOut({ redirect: false });
    router.push("/login");
  }

  return (
    <div className="flex items-center gap-2 text-sm text-(--hero-text) sm:gap-3">
      <span className="hidden rounded-full border border-(--hero-border) px-3 py-1 text-xs text-(--hero-muted) md:inline-flex">
        {email}
      </span>
      <Link href="/settings/security" className="btn btn-hero btn-pill text-xs sm:text-sm">
        Security
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="btn btn-primary btn-pill text-xs sm:text-sm"
      >
        Log out
      </button>
    </div>
  );
}
