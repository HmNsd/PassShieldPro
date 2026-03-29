"use client";

import { SessionProvider } from "next-auth/react";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

type VaultContextValue = {
  vaultKey: CryptoKey | null;
  setVaultKey: (key: CryptoKey | null) => void;
  clearVaultKey: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const VaultContext = createContext<VaultContextValue | null>(null);

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "dark";
    }

    const saved = localStorage.getItem("psp-theme");
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("psp-theme", theme);
  }, [theme]);

  const value = useMemo(() => ({
    theme,
    toggleTheme: () => setTheme(t => t === "dark" ? "light" : "dark"),
  }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function VaultProvider({ children }: { children: React.ReactNode }) {
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);

  const value = useMemo(
    () => ({
      vaultKey,
      setVaultKey,
      clearVaultKey: () => setVaultKey(null),
    }),
    [vaultKey],
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <VaultProvider>{children}</VaultProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside AppProviders.");
  return context;
}

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) throw new Error("useVault must be used inside AppProviders.");
  return context;
}
