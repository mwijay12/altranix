"use client";

import { useSyncExternalStore } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const subscribeIntro = (callback: () => void) => {
  window.addEventListener("altraware:intro-complete", callback);
  return () => window.removeEventListener("altraware:intro-complete", callback);
};
const introComplete = () => !document.querySelector("[data-home-intro-preloader]");

/** A single-line welcome, inspired by the Apple Hello path-drawing effect. */
export function WelcomeDrawEffect({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const ready = useSyncExternalStore(subscribeIntro, introComplete, () => false);
  return (
    <motion.svg className={cn("h-auto", className)} viewBox="0 0 740 230" fill="none" aria-hidden="true" focusable="false">
      <motion.path
        d="M30 112 C25 147 21 185 37 186 C52 187 67 137 77 114 C70 147 65 184 82 185 C101 187 113 142 128 112 C142 85 160 94 159 112 C158 127 143 143 126 144 C123 174 135 188 154 185 C184 180 209 136 215 98 C224 44 214 26 203 40 C191 57 180 124 182 156 C184 181 193 190 208 183 C226 174 239 151 249 126 C261 97 286 94 296 107 M296 107 C279 94 253 113 247 142 C240 173 252 187 271 185 C291 183 306 165 319 137 C334 104 349 94 367 98 C390 103 390 127 379 152 C370 173 352 187 338 182 C323 176 325 150 336 130 C349 105 369 96 384 100 C399 103 410 113 426 105 M428 105 C421 134 415 160 411 183 M411 183 C422 146 439 101 457 100 C475 99 462 144 456 181 M456 181 C469 142 486 99 503 101 C520 103 506 152 507 168 C509 194 530 189 550 164 C561 150 567 138 573 126 C586 98 606 95 615 108 C622 120 606 139 580 144 C575 171 585 186 604 185 C640 183 676 165 707 143"
        stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"
        initial={reduced ? false : { pathLength: 0, opacity: 1 }}
        animate={reduced || ready ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 1 }}
        transition={reduced ? { duration: 0 } : { pathLength: { duration: 3.8, ease: "easeInOut" } }}
      />
    </motion.svg>
  );
}
