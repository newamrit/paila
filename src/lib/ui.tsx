/* UI preferences: theme + currency (own module to avoid import cycles) */
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { USD_TO_NPR } from "./data";

export type Currency = "USD" | "NPR";
export type Theme = "dark" | "light";

interface UICtx {
  theme: Theme;
  toggleTheme: () => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  money: (n: number) => string;
}

const UI = createContext<UICtx>({
  theme: "light",
  toggleTheme: () => {},
  currency: "USD",
  setCurrency: () => {},
  money: (n) => "$" + Number(n || 0).toLocaleString("en-US"),
});
export const useUI = () => useContext(UI);

export function UIProvider({ children }: { children: React.ReactNode }) {
  /* Light is the default; dark only when the visitor explicitly chose it. */
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem("paila_theme") === "dark" ? "dark" : "light"; } catch { return "light"; }
  });
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try { return localStorage.getItem("paila_currency") === "NPR" ? "NPR" : "USD"; } catch { return "USD"; }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#e4edeb" : "#0b161d");
    try { localStorage.setItem("paila_theme", theme); } catch { /* ignore */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem("paila_currency", currency); } catch { /* ignore */ }
  }, [currency]);

  const money = useCallback(
    (n: number) => {
      if (currency === "NPR") {
        const npr = Math.round((Number(n || 0) * USD_TO_NPR) / 10) * 10;
        return "\u0930\u0942 " + npr.toLocaleString("en-IN");
      }
      return "$" + Number(n || 0).toLocaleString("en-US");
    },
    [currency]
  );

  const value: UICtx = {
    theme,
    toggleTheme: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    currency,
    setCurrency: setCurrencyState,
    money,
  };

  return <UI.Provider value={value}>{children}</UI.Provider>;
}
