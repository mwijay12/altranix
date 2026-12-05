"use client";

import { Moon, Sun } from "lucide-react";
import { useApp } from "./Providers";
import styles from "./ThemeControl.module.css";

export function ThemeControl() {
  const { theme, toggleTheme } = useApp();
  return <button type="button" className={styles.button} onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} title={theme === "dark" ? "Light theme" : "Dark theme"}>{theme === "dark" ? <Sun size={18}/> : <Moon size={18}/>}</button>;
}
