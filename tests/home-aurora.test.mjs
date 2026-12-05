import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('opening aurora respects the original journey and performance fallbacks', () => {
  const journey = read('src/components/Journey.tsx');
  const aurora = read('src/components/ui/aurora/Aurora.jsx');
  assert.match(journey, /"ideas made", "for real", "life\."/);
  assert.match(journey, /prefers-reduced-motion: no-preference/);
  assert.match(journey, /auroraEnabled && introVisible/);
  assert.match(journey, /latest < \.43/);
  assert.match(journey, /mouseInteraction=\{false\}/);
  assert.match(journey, /startJourney\(parts, HERO_WORD/);
  assert.match(aurora, /intersection\.disconnect\(\)/);
  assert.match(aurora, /cancelAnimationFrame\(raf\)/);
  assert.match(aurora, /getContext\('webgl2'/);
});
