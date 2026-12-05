/** Small, bounded brush grid: overlapping strokes retain the strongest heat. */
export function addHeat(grid: Float32Array, cols: number, rows: number, cx: number, cy: number, radius: number) {
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(rows - 1, Math.ceil(cy + radius)); y++) {
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(cols - 1, Math.ceil(cx + radius)); x++) {
      const distance = (x - cx) ** 2 + (y - cy) ** 2;
      const strength = Math.exp(-distance / (radius * radius * .35));
      const index = y * cols + x;
      grid[index] = Math.max(grid[index], strength);
    }
  }
}
export const heatDecay = (seconds: number) => Math.exp(-Math.max(0, seconds) / .7);
export const viewportProgress = (top: number, height: number, viewport: number) =>
  Math.min(1, Math.max(0, (viewport - top) / (viewport + height)));
