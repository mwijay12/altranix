"use client";
import { useEffect, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";
import { SPRING_SOFT } from "@/lib/motion";
import { useApp } from "./Providers";

export function AnimatedCurrency({ amount }: { amount: number }) {
  const { currency, formatPrice } = useApp();
  const reduced = useReducedMotion();
  const target = currency === "USD" ? Math.round(amount / 2600) : amount;
  const value = useSpring(target, SPRING_SOFT);
  const [display, setDisplay] = useState(target);
  useMotionValueEvent(value, "change", latest => setDisplay(Math.round(latest)));
  useEffect(() => { if (reduced) value.jump(target); else value.set(target); }, [target, reduced, value]);
  const text = `${currency === "USD" ? "$" : "TSh "}${(reduced ? target : display).toLocaleString("en-US")}`;
  return <span className="tabular-nums"><span aria-hidden="true">{text}</span><span className="sr-only">{formatPrice(amount)}</span></span>;
}
