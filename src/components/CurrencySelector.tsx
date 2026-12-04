"use client";

import { useApp } from "./Providers";
import styles from "./CurrencySelector.module.css";

export function CurrencySelector() {
  const { currency, setCurrency } = useApp();
  return <div className={styles.selector} role="group" aria-label="Display prices in">
    <span>Prices in</span>
    <button type="button" aria-pressed={currency === "TZS"} onClick={() => setCurrency("TZS")}>TSh</button>
    <button type="button" aria-pressed={currency === "USD"} onClick={() => setCurrency("USD")}>USD $</button>
  </div>;
}
