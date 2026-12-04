/** Route through the spaces between cards, curving around alternate sides. */
export type SnakeCard = { left: number; right: number; top: number; bottom: number };
export function processSnakePath(width: number, height: number, cards: SnakeCard[]): string {
  if (!cards.length || width <= 0 || height <= 0) return "";
  const left = Math.max(12, Math.min(...cards.map(card => card.left)) + 10);
  const right = Math.min(width - 12, Math.max(...cards.map(card => card.right)) - 10);
  if (right <= left) return "";
  const leftOuter = Math.max(6, Math.min(...cards.map(card => card.left)) - Math.min(55, width * .09));
  const rightOuter = Math.min(width - 6, Math.max(...cards.map(card => card.right)) + Math.min(55, width * .09));
  const gaps = [Math.max(6, cards[0].top - 20), ...cards.slice(0, -1).map((card, i) => (card.bottom + cards[i + 1].top) / 2), Math.min(height - 6, cards[cards.length - 1].bottom + 22)];
  let path = `M ${left} ${gaps[0]}`;
  for (let i = 0; i < cards.length; i++) {
    const from = i % 2 === 0 ? left : right;
    const to = i % 2 === 0 ? right : left;
    const outer = i % 2 === 0 ? rightOuter : leftOuter;
    const y = gaps[i];
    const nextY = gaps[i + 1];
    // Matching horizontal tangents at every join avoids sharp corners.
    path += ` C ${from + (to - from) * .35} ${y}, ${from + (to - from) * .65} ${y}, ${to} ${y}`;
    path += ` C ${outer} ${y}, ${outer} ${nextY}, ${to} ${nextY}`;
  }
  const endFrom = cards.length % 2 === 0 ? left : right;
  const endTo = cards.length % 2 === 0 ? right : left;
  path += ` C ${endFrom + (endTo - endFrom) * .35} ${gaps[cards.length]}, ${endFrom + (endTo - endFrom) * .65} ${gaps[cards.length]}, ${endTo} ${gaps[cards.length]}`;
  return path;
}
