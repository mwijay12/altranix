"use client";

import { useEffect, useRef } from "react";

type Props = { value: number; mode: "phases" | "price"; currency: "TZS" | "USD"; className?: string };

function format(value: number, mode: Props["mode"], currency: Props["currency"]) {
  if (mode === "phases") return `01–${String(Math.round(value)).padStart(2, "0")}`;
  return currency === "USD" ? `$${Math.round(value / 2600).toLocaleString("en-US")}` : `TSh ${Math.round(value / 1000)}K`;
}

/** Final value remains in server HTML and is announced only once to assistive tech. */
export function AnimatedMetric({ value, mode, currency, className }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = format(value, mode, currency);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    node.textContent = final;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1300);
        node.textContent = format(value * (1 - Math.pow(1 - t, 3)), mode, currency);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.35 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value, mode, currency, final]);
  return <span className={className}><span className="sr-only">{final}</span><span aria-hidden="true" ref={ref}>{final}</span></span>;
}
