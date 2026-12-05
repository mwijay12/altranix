"use client";

import { motion, useReducedMotion } from "motion/react";
import { SPRING_SNAPPY } from "@/lib/motion";
import { useApp } from "./Providers";
import styles from "./CurrencySelector.module.css";

export function CurrencySelector() {
  const { currency, setCurrency } = useApp();
  const reduced = useReducedMotion();
  return <div className={styles.selector} role="group" aria-label="Display prices in">
    <span>Prices in</span>
    <button type="button" aria-pressed={currency === "TZS"} onClick={() => setCurrency("TZS")}>{currency === "TZS" && <motion.span layoutId="pricing-currency-pill" className={styles.indicator} transition={reduced ? {duration: 0} : SPRING_SNAPPY} />}<span>TSh</span></button>
    <button type="button" aria-pressed={currency === "USD"} onClick={() => setCurrency("USD")}>{currency === "USD" && <motion.span layoutId="pricing-currency-pill" className={styles.indicator} transition={reduced ? {duration: 0} : SPRING_SNAPPY} />}<span>USD $</span></button>
  </div>;
}
