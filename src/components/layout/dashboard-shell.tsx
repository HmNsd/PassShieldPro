import Link from "next/link";

import { UserMenu } from "@/components/layout/user-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

type DashboardShellProps = {
  title: string;
  description: string;
  userEmail: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
};

export function DashboardShell({
  title,
  description,
  userEmail,
  children,
  actions,
}: DashboardShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-(--hero-border) bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-6">
          <div className="min-w-0">
            <Link href="/" className="text-xs uppercase tracking-[0.32em] text-(--promo-surface) sm:text-sm">
              PassShieldPro
            </Link>
            <p className="mt-1 hidden max-w-xl truncate text-sm text-(--hero-muted) sm:block">{description}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <UserMenu email={userEmail} />
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-6 sm:py-10">
        <section className="flex flex-col gap-4 rounded-3xl border border-(--hero-border) bg-(--surface) p-6 text-(--foreground) shadow-2xl sm:p-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
            <p className="mt-2 max-w-2xl text-sm text-(--hero-muted) sm:mt-3 sm:text-base">{description}</p>
          </div>
          {actions ? <div className={cn("flex flex-wrap gap-3")}>{actions}</div> : null}
        </section>
        {children}
      </main>
    </div>
  );
}
