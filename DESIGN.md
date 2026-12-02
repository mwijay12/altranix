# DESIGN.md — Altraware Technology Design System

## 1. Aesthetic Direction
High-key architectural editorial paired with a single purposeful WebGL opening journey. Generous whitespace (70% breathing room), `1px` hairline structural rules, semi-transparent ambient elevation where functional, zero nested bordered cards, and zero rounded-square icon tiles.

## 2. Color Palette (Max 4 Core Tones)
- **Warm Chalk Canvas (`--bg-canvas`):** `#F7F5F0` (light) / `#060709` (dark)
- **Obsidian Ink (`--ink-primary`):** `#0B0D12` (light) / `#F7F5F0` (dark)
- **Brand Mark Royal Violet:** `#6931C9` (reserved strictly for the authentic Altraware cloud-infinity logo mark `/altraware-logo.png` — never used as glowing AI-slop gradients)
- **Signal Vermilion (`--accent-terracotta`):** `#E84A27` (primary action & live telemetry accent), supported by **Cobalt** `#2563EB` and **Emerald** `#059669` for technical diagrams & verification states.

## 3. Typography
- **Display & UI Face:** `Involve` (with `Plus Jakarta Sans` local fallback), `-0.04em` display tracking, `-0.025em` body tracking.
- **Technical / Financial Face:** `JetBrains Mono` with `font-variant-numeric: tabular-nums` on all prices, counters, POS receipts, and coordinates.
- **Typographic Craft:** Curly quotes (`“ ”`, `’`), true ellipsis (`…`), `>= 16px` font size on all mobile form inputs to prevent iOS zoom.

## 4. Motion & Accessibility Rules
- **Compositor-only transforms:** Only animate `transform` and `opacity` (never `padding`, `width`, `height`, or `top`).
- **Curves:** `cubic-bezier(0.22, 1, 0.36, 1)` ease-out for enter/feedback transitions (`<= 250ms`), honoring `prefers-reduced-motion` everywhere.
- **Mobile targets:** Minimum `44×44px` tap area, `100svh` sticky stage, `-webkit-tap-highlight-color: transparent`.
