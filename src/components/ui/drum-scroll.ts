/** Map the native sticky runway to a discrete project index. */
export function projectIndexAtScroll(distance: number, travel: number, count: number): number {
  if (count <= 1 || travel <= 0) return 0;
  const progress = Math.max(0, Math.min(1, distance / travel));
  return Math.round(progress * (count - 1));
}
