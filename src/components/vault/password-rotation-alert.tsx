import Link from "next/link";

import type { PasswordRotationSummary } from "@/types";

type PasswordRotationAlertProps = {
  summary: PasswordRotationSummary;
};

export function PasswordRotationAlert({ summary }: PasswordRotationAlertProps) {
  if (!summary.dueCount && !summary.nextCount) return null;

  return (
    <section className="rounded-3xl border border-(--panel-border) bg-(--panel) p-5 sm:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-(--brand)">
            Password rotation reminder
          </p>
          <h2 className="mt-2 text-xl font-semibold text-(--foreground) sm:text-2xl">
            {summary.dueCount
              ? `${summary.dueCount} password${summary.dueCount > 1 ? "s are" : " is"} older than 90 days`
              : `${summary.nextCount} password${summary.nextCount > 1 ? "s are" : " is"} approaching 90 days`}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-(--soft-text)">
            Review older credentials and update the password to reduce reuse risk.
          </p>
        </div>
        <Link href="/generator" className="btn btn-primary btn-pill shrink-0">
          Generate a fresh password
        </Link>
      </div>
    </section>
  );
}
