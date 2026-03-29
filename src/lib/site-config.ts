export const siteConfig = {
  name: "PassShieldPro",
  shortName: "PassShield",
  description:
    "PassShieldPro is a secure password manager with browser-side encryption, a dedicated password generator, and a master-password-protected vault for modern login security.",
  keywords: [
    "password manager",
    "secure password manager",
    "password vault",
    "encrypted password vault",
    "password generator",
    "browser-side encryption",
    "credential manager",
    "master password vault",
    "secure login storage",
    "password security app",
  ],
} as const;

export function getSiteUrl() {
  const fallbackUrl = "http://localhost:3000";
  const rawUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.NEXTAUTH_URL ??
    process.env.VERCEL_PROJECT_PRODUCTION_URL ??
    fallbackUrl;

  const normalizedUrl = rawUrl.startsWith("http")
    ? rawUrl
    : `https://${rawUrl}`;

  return normalizedUrl.replace(/\/+$/, "");
}

export function toAbsoluteUrl(path = "/") {
  return new URL(path, getSiteUrl()).toString();
}
