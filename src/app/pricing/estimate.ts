/** Indicative project-only range. Support is a separate recurring cost. */
export function calculateEstimate(subtotal: number, includeVat: boolean) {
  const contingency = Math.round(subtotal * 0.18);
  const vatLow = includeVat ? Math.round(subtotal * 0.18) : 0;
  const vatHigh = includeVat ? Math.round((subtotal + contingency) * 0.18) : 0;
  return { subtotal, contingency, vatLow, vatHigh, low: subtotal + vatLow, high: subtotal + contingency + vatHigh };
}
