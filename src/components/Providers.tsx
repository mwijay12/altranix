"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

export type Currency = "TZS" | "USD";
export type Theme = "light" | "dark";
export type Lang = "EN" | "SW";

const TZS_PER_USD = 2600;
const STORAGE_EVENT = "altraware:storage";

function subscribeToStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORAGE_EVENT, callback);
  };
}

function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const saved = window.localStorage.getItem("altraware_theme");
  return saved === "dark" ? "dark" : "light";
}

function readStoredCurrency(): Currency {
  if (typeof window === "undefined") return "TZS";
  const saved = window.localStorage.getItem("altraware_currency");
  return saved === "USD" ? "USD" : "TZS";
}

interface AppContextValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  toggleCurrency: () => void;
  formatPrice: (amountTzs: number, compact?: boolean) => string;
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function Providers({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore<Theme>(
    subscribeToStore,
    readStoredTheme,
    () => "light"
  );
  const currency = useSyncExternalStore<Currency>(
    subscribeToStore,
    readStoredCurrency,
    () => "TZS"
  );
  const [lang, setLang] = useState<Lang>("EN");

  const setTheme = useCallback((next: Theme) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("altraware_theme", next);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }, []);

  const setCurrency = useCallback((next: Currency) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("altraware_currency", next);
    window.dispatchEvent(new Event(STORAGE_EVENT));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const formatPrice = (amountTzs: number, compact = false) => {
    if (currency === "USD") {
      const usd = Math.round(amountTzs / TZS_PER_USD);
      return `$${usd.toLocaleString("en-US")}`;
    }
    if (compact && amountTzs >= 1000000) {
      const m = amountTzs / 1000000;
      return `TSh ${Number.isInteger(m) ? m : m.toFixed(1)}M`;
    }
    if (compact && amountTzs >= 1000) {
      return `TSh ${Math.round(amountTzs / 1000)}K`;
    }
    return `TSh ${amountTzs.toLocaleString("en-US")}`;
  };

  return (
    <AppContext.Provider
      value={{
        currency,
        setCurrency,
        toggleCurrency: () => setCurrency(currency === "TZS" ? "USD" : "TZS"),
        formatPrice,
        theme,
        setTheme,
        toggleTheme: () => setTheme(theme === "light" ? "dark" : "light"),
        lang,
        setLang,
        toggleLang: () => setLang((l) => (l === "EN" ? "SW" : "EN")),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside Providers");
  return ctx;
}
