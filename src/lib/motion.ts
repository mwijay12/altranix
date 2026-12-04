/** Shared, compositing-friendly timing for reveals and interface feedback. */
export const motionEase = {
  reveal: [0.16, 1, 0.3, 1],
  feedback: [0.22, 1, 0.36, 1],
} as const;
export const motionTiming = { reveal: 0.65, feedback: 0.2, stagger: 0.055 } as const;
