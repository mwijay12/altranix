/** Shared motion values; reduced-motion decisions remain local to each component. */
export const EASE_EXPO = [0.16, 1, 0.3, 1] as const;
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const SPRING_SNAPPY = { type: "spring", stiffness: 360, damping: 30 } as const;
export const SPRING_SOFT = { type: "spring", stiffness: 260, damping: 28 } as const;
export const DURATION = { fast: 0.16, ui: 0.24, reveal: 0.55, line: 0.65, draw: 0.7 } as const;
export const STAGGER = { tight: 0.045, base: 0.06, cap: 0.36 } as const;
export const VIEWPORT_ONCE = { once: true, amount: 0.25 } as const;

/** Backwards-compatible aliases for existing choreography. */
export const motionEase = { reveal: EASE_EXPO, feedback: EASE_OUT } as const;
export const motionTiming = { reveal: DURATION.line, feedback: DURATION.ui, stagger: STAGGER.base } as const;
