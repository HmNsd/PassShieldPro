import Link from "next/link";

import { formatDate } from "@/lib/utils";
import type { CredentialListItem } from "@/types";

type CredentialListProps = {
  credentials: CredentialListItem[];
  query?: string;
};

export function CredentialList({ credentials, query }: CredentialListProps) {
  if (!credentials.length) {
    return (
      <div className="rounded-3xl border border-(--panel-border) bg-(--panel) p-10 text-center text-(--soft-text)">
        {query ? "No saved credentials match that search." : "Your vault is empty. Add the first credential to get started."}
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {credentials.map((credential) => (
        <Link
          key={credential.id}
          href={`/vault/${credential.id}`}
          className="block rounded-3xl border border-(--panel-border) bg-(--panel) p-5 transition hover:-translate-y-0.5 hover:border-(--foreground) sm:p-6"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-(--quiet-text)">{credential.siteHost}</p>
              <h3 className="mt-2 text-xl font-semibold text-(--foreground)">
                {credential.displayName || credential.siteUrl}
              </h3>
              <p className="mt-1 text-sm text-(--soft-text)">{credential.siteUrl}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full bg-(--surface-strong) px-3 py-1 text-xs font-medium text-(--soft-text)">
                  Password age: {credential.passwordAgeDays} days
                </span>
                {credential.passwordRotationDue ? (
                  <span className="rounded-full bg-(--promo-surface) px-3 py-1 text-xs font-semibold text-(--promo-ink)">
                    Change password
                  </span>
                ) : null}
              </div>
            </div>
            <div className="text-sm text-(--quiet-text)">
              Updated {formatDate(credential.updatedAt)}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
