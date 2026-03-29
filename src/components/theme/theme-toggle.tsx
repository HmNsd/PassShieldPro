"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "@/components/providers/app-providers";

function subscribe() {
  return () => {};
}

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  if (!mounted) {
    return (
      <button
        type="button"
        disabled
        aria-label="Toggle theme"
        className="inline-flex items-center gap-2 rounded-full border border-(--hero-border) bg-(--surface)/10 px-3 py-1.5 text-xs font-medium text-(--hero-text) opacity-0 sm:px-4 sm:py-2 sm:text-sm"
      >
        <span className="text-sm leading-none">☾</span>
        <span>Dark</span>
      </button>
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex items-center gap-2 rounded-full border border-(--hero-border) bg-(--surface)/10 px-3 py-1.5 text-xs font-medium text-(--hero-text) transition hover:bg-(--surface)/20 cursor-pointer sm:px-4 sm:py-2 sm:text-sm"
    >
      <span className="text-sm leading-none">{isDark ? "☀" : "☾"}</span>
      <span>{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
