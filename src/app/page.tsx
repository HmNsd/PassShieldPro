import type { Metadata } from "next";
import Link from "next/link";

import { createPageMetadata } from "@/lib/seo";
import { siteConfig, toAbsoluteUrl } from "@/lib/site-config";
import { getCurrentUser } from "@/server/auth";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const trustStats = [
  { value: "Browser-side", label: "encryption before secrets reach your server" },
  { value: "2-layer", label: "protection with login password plus master password" },
  { value: "1 vault", label: "for passwords, usernames, hints, and generated credentials" },
];

const coreFeatures = [
  {
    title: "Encrypted vault",
    body: "Save credentials with URL, username, password, and private hints while keeping the sensitive fields encrypted in the browser.",
  },
  {
    title: "Password generator",
    body: "Create long, unique passwords with controls for symbols, numbers, length, and ambiguous characters.",
  },
  {
    title: "Simple recovery path",
    body: "Generate a one-time recovery key during onboarding so you can re-wrap the vault key without storing plaintext secrets.",
  },
  {
    title: "Searchable metadata",
    body: "Find accounts quickly by site URL, host, or display name while the secret values stay encrypted at rest.",
  },
];

const setupSteps = [
  {
    title: "Create your account",
    body: "Sign up with email and a login password used only for authentication.",
  },
  {
    title: "Set your master password",
    body: "Generate the vault key in the browser and protect it with your master password plus recovery key.",
  },
  {
    title: "Add and manage credentials",
    body: "Save site logins, reveal passwords when needed, and edit or remove items from the vault anytime.",
  },
  {
    title: "Generate stronger passwords",
    body: "Use the built-in generator to replace weak or reused passwords with stronger ones.",
  },
];

export const metadata: Metadata = createPageMetadata({
  title: "Secure password manager and encrypted password vault",
  description:
    "Use PassShieldPro to store credentials in an encrypted password vault, generate strong passwords, and protect logins with a separate master password.",
  path: "/",
  keywords: [
    "best password manager app",
    "password vault app",
    "secure credential storage",
    "password manager with generator",
  ],
});

export default async function Home() {
  const user = await getCurrentUser();
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      url: toAbsoluteUrl("/"),
      description: siteConfig.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      applicationCategory: "SecurityApplication",
      operatingSystem: "Web",
      name: siteConfig.name,
      url: toAbsoluteUrl("/"),
      description:
        "A secure password manager for generating strong passwords and storing encrypted credentials in a master-password-protected vault.",
      featureList: [
        "Encrypted password vault",
        "Browser-side credential encryption",
        "Password generator",
        "Recovery key support",
      ],
    },
  ];

  return (
    <main className="min-h-screen bg-background text-(--hero-text)">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData),
        }}
      />
      <section className="bg-background">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">

          {/* Nav */}
          <header className="flex items-center justify-between gap-3 py-6 sm:py-8">
            <div>
              <p className="text-sm sm:text-lg font-bold uppercase tracking-[0.32em] text-(--promo-surface)">
                PassShieldPro
              </p>
              <p className="mt-1 hidden text-sm text-(--hero-muted) sm:block">
                Start browsing. We&apos;ll handle secure logins.
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <Link href={user ? "/vault" : "/login"} className="btn btn-hero btn-pill text-sm px-3 py-2 sm:px-4 sm:py-2">
                {user ? "Open vault" : "Log in"}
              </Link>
              <Link href={user ? "/vault/new" : "/register"} className="btn btn-primary btn-pill text-sm px-3 py-2 sm:px-4 sm:py-2">
                {user ? "Add credential" : "Get started"}
              </Link>
            </div>
          </header>

          {/* Hero headline + vault preview */}
          <div className="grid gap-10 py-4 sm:py-8 lg:grid-cols-[1.1fr,0.9fr] lg:gap-12 lg:py-12">
            <div>
              <p className="inline-flex rounded-full border border-(--hero-border) bg-(--surface)/10 px-3 py-1.5 text-xs uppercase tracking-[0.28em] text-(--promo-surface) sm:px-4 sm:py-2">
                A simple and secure password manager
              </p>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:mt-8 sm:text-5xl md:text-6xl lg:text-7xl">
                Keep all your credentials secure in one place.
              </h1>
              <p className="mt-4 text-base leading-8 text-(--hero-muted) sm:mt-6 sm:text-lg">
                Start browsing while PassShieldPro handles secure logins with
                encrypted credential storage, strong password generation, and a
                dedicated vault unlock flow in the browser.
              </p>
              <div className="mt-8 flex flex-wrap gap-3 sm:mt-10 sm:gap-4">
                <Link href={user ? "/vault" : "/register"} className="btn btn-primary">
                  {user ? "Go to your vault" : "Get started"}
                </Link>
                <Link href="/generator" className="btn btn-hero">
                  Try password generator
                </Link>
              </div>
              <p className="mt-4 text-sm text-(--hero-muted)">
                Browser-side encryption. Recovery key support. Clean MVP workflow.
              </p>
            </div>

            <div className="rounded-4xl border border-(--hero-border) bg-(--surface)/10 p-4 backdrop-blur sm:p-6">
              <div className="rounded-3xl bg-(--panel) p-4 text-foreground shadow-[0_30px_70px_var(--shadow)] sm:p-6">
                <div className="flex items-center justify-between border-b border-(--panel-border) pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-(--quiet-text)">
                      Vault preview
                    </p>
                    <h2 className="mt-1 text-lg font-semibold sm:mt-2 sm:text-2xl">
                      Today&apos;s secure essentials
                    </h2>
                  </div>
                  <span className="rounded-full bg-(--surface-strong) px-2 py-1 text-xs font-semibold text-(--accent) sm:px-3">
                    Encrypted
                  </span>
                </div>
                <div className="mt-4 space-y-2 sm:mt-5 sm:space-y-3">
                  {[
                    ["github.com", "username + password + hint"],
                    ["bank.example", "master-password protected"],
                    ["vercel.com", "generated 24-character password"],
                  ].map(([site, detail]) => (
                    <div
                      key={site}
                      className="rounded-2xl border border-(--panel-border) bg-(--panel-muted) px-3 py-2 sm:px-4 sm:py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-mono text-xs text-foreground sm:text-sm">{site}</div>
                        <span className="text-xs uppercase tracking-[0.18em] text-(--quiet-text)">
                          vault item
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-(--soft-text) sm:text-sm">{detail}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 grid gap-3 grid-cols-2 sm:mt-4">
                  <div className="rounded-2xl bg-(--surface-strong) px-3 py-3 sm:px-4 sm:py-4">
                    <p className="text-xs uppercase tracking-[0.18em] text-(--quiet-text)">
                      Unlock model
                    </p>
                    <p className="mt-1 text-xs leading-5 text-(--soft-text) sm:mt-2 sm:text-sm sm:leading-6">
                      Login password for auth, master password for vault access.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-(--promo-surface) px-3 py-3 text-(--promo-ink) sm:px-4 sm:py-4">
                    <p className="text-xs uppercase tracking-[0.18em]">Generator</p>
                    <p className="mt-1 font-mono text-xs sm:mt-2 sm:text-sm">Qf7!rM2#vL9@xP4$kD8</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trust stats */}
          <div className="grid gap-4 py-4 sm:gap-4 sm:py-6 md:grid-cols-3">
            {trustStats.map((item) => (
              <div
                key={item.value}
                className="rounded-3xl border border-(--hero-border) bg-(--surface)/10 px-5 py-5 sm:px-6 sm:py-6"
              >
                <div className="text-xl font-semibold text-(--hero-text) sm:text-2xl">
                  {item.value}
                </div>
                <p className="mt-2 text-sm leading-6 text-(--hero-muted)">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          {/* What is a password manager */}
          <div className="grid gap-8 border-t border-(--hero-border) py-12 sm:gap-12 sm:py-16 lg:grid-cols-[0.95fr,1.05fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-(--promo-surface) sm:text-sm">
                What is a password manager?
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:mt-4 sm:text-4xl">
                A digital vault that remembers passwords so you do not have to.
              </h2>
            </div>
            <div className="space-y-4 text-base leading-8 text-(--hero-muted) sm:space-y-5 sm:text-lg">
              <p>
                A password manager stores login credentials, generates strong
                passwords, and helps you keep accounts organized instead of
                scattering secrets across notes, browsers, or spreadsheets.
              </p>
              <p>
                In this app, sensitive fields are encrypted in the browser before
                they are saved. That keeps the server responsible for storage and
                access control, not plaintext password handling.
              </p>
            </div>
          </div>

          {/* Core features */}
            <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
              {coreFeatures.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-3xl border border-(--hero-border) bg-(--surface)/10 p-5 sm:p-7"
                >
                  <p className="text-xs uppercase tracking-[0.22em] text-(--promo-surface) sm:text-sm">
                    Feature
                  </p>
                  <h3 className="mt-2 text-xl font-semibold sm:mt-3 sm:text-2xl">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-(--hero-muted) sm:mt-4">{feature.body}</p>
                </div>
              ))}
          
          </div>

          {/* How it works */}
          <div className=" py-12 sm:py-16">
            <div className="grid gap-8 lg:grid-cols-[0.9fr,1.1fr] lg:gap-10">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-(--promo-surface) sm:text-sm">
                  How it works
                </p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:mt-4 sm:text-4xl">
                  Set up your vault in a few clear steps.
                </h2>
                <p className="mt-4 text-base leading-8 text-(--hero-muted) sm:mt-5 sm:text-lg">
                  The flow is intentionally simple: create an account, protect the
                  vault key, then start storing and generating credentials without clutter.
                </p>
              </div>
              <div className="grid gap-3 sm:gap-4">
                {setupSteps.map((step, index) => (
                  <div
                    key={step.title}
                    className="flex gap-4 rounded-3xl border border-(--hero-border) bg-(--surface)/10 p-4 sm:gap-5 sm:p-6"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--promo-surface) text-sm font-semibold text-(--promo-ink) sm:h-12 sm:w-12">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold sm:text-xl">{step.title}</h3>
                      <p className="mt-1 text-sm leading-7 text-(--hero-muted) sm:mt-2">{step.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          
            <div className="rounded-4xl border border-(--hero-border) bg-(--surface)/5 p-2 sm:p-4 md:p-10 mb-8 sm:mb-12">
              <p className="text-xs uppercase tracking-[0.28em] text-(--promo-surface) sm:text-sm">
                Ready to use it?
              </p>
              <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div className="max-w-2xl">
                  <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    Start saving credentials with a cleaner, safer workflow.
                  </h2>
                  <p className="mt-3 text-base leading-8 text-(--hero-muted) sm:mt-4 sm:text-lg">
                    Create an account, set your master password, and begin
                    building a secure vault for your everyday logins.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href={user ? "/vault" : "/register"} className="btn btn-primary">
                    {user ? "Open vault" : "Create account"}
                  </Link>
                  <Link href="/generator" className="btn btn-hero">
                    Try generator
                  </Link>
                </div>
              </div>
            </div>
          </div>

       
      </section>
    </main>
  );
}
