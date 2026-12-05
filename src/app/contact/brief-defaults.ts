/** Defaults are suggestions only; visitors can change both fields before sending. */
export function getBriefDefaults(packageId: string): { typeIndex: number; budgetIndex: number } {
  const id = packageId.trim().toLowerCase();
  if (id.includes("faida")) return { typeIndex: 3, budgetIndex: 2 };
  if (id.includes("caretrack")) return { typeIndex: 4, budgetIndex: 3 };
  if (id.includes("system")) return { typeIndex: 2, budgetIndex: 2 };
  if (id.includes("app")) return { typeIndex: 1, budgetIndex: 1 };
  if (id === "pro-portal") return { typeIndex: 0, budgetIndex: 1 };
  return { typeIndex: 0, budgetIndex: 0 };
}
