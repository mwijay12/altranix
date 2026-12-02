"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Currency = "TZS" | "USD";
export type Theme = "light" | "dark";
export type Lang = "EN" | "SW";

const TZS_PER_USD = 2600;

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
  const [currency, setCurrency] = useState<Currency>("TZS");
  const [theme, setTheme] = useState<Theme>("light");
  const [lang, setLang] = useState<Lang>("EN");

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("altraware_theme") as Theme | null;
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
    const savedCurrency = window.localStorage.getItem("altraware_currency") as Currency | null;
    if (savedCurrency === "TZS" || savedCurrency === "USD") {
      setCurrency(savedCurrency);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    window.localStorage.setItem("altraware_theme", theme);
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem("altraware_currency", currency);
  }, [currency]);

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
        toggleCurrency: () =>
          setCurrency((prev) => (prev === "TZS" ? "USD" : "TZS")),
        formatPrice,
        theme,
        setTheme,
        toggleTheme: () => setTheme((prev) => (prev === "light" ? "dark" : "light")),
        lang,
        setLang,
        toggleLang: () => setLang((prev) => (prev === "EN" ? "SW" : "EN")),
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside Providers");
  }
  return ctx;
}
