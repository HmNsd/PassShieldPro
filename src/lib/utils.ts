import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function normalizeUrl(input: string) {
  const withProtocol = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  const url = new URL(withProtocol);

  return {
    siteUrl: url.toString(),
    siteHost: url.hostname.replace(/^www\./, ""),
  };
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function getPasswordAgeDays(value: Date | string) {
  const updatedAt = new Date(value);
  const diffMs = Date.now() - updatedAt.getTime();
  const msPerDay = 1000 * 60 * 60 * 24;

  return Math.max(0, Math.floor(diffMs / msPerDay));
}

export function isPasswordRotationDue(value: Date | string, maxAgeDays = 90) {
  return getPasswordAgeDays(value) >= maxAgeDays;
}
