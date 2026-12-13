/** A browser tab sees the full greeting once. Storage can be unavailable in private modes. */
export const HOME_VISIT_KEY = "altraware-home-visited-v1";
let visitedInMemory = false;
export function isReturningHome(storage?: Pick<Storage, "getItem" | "setItem">): boolean {
  let returning = visitedInMemory;
  try {
    returning ||= storage?.getItem(HOME_VISIT_KEY) === "1";
    storage?.setItem(HOME_VISIT_KEY, "1");
  } catch { /* Keep the site usable when browser storage is unavailable. */ }
  visitedInMemory = true;
  return returning;
}
export function journeyProgress(scrollProgress: number, returning: boolean): number {
  const p = Math.max(0, Math.min(1, scrollProgress));
  return returning ? 0.52 + p * 0.48 : p;
}
