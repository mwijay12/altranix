import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('mobile typing and tech card reveals retain readable fallbacks', () => {
  const app = readFileSync('src/components/AppSection.tsx', 'utf8');
  const appCss = readFileSync('src/components/AppSection.module.css', 'utf8');
  const cards = readFileSync('src/components/TechStickers.tsx', 'utf8');
  const cardCss = readFileSync('src/components/TechStickers.module.css', 'utf8');
  assert.match(app, /aria-label="ufundi wa dunia\. built for Tanzania\."/);
  assert.match(appCss, /prefers-reduced-motion:no-preference/);
  assert.match(appCss, /@keyframes mobile-type\{from\{clip-path:/);
  assert.equal((cards.match(/data-tech-card/g) || []).length, 4); // selector plus three cards
  assert.match(cards, /IntersectionObserver/);
  assert.match(cardCss, /\.card\[data-revealed=true\]/);
  assert.match(cardCss, /prefers-reduced-motion:no-preference/);
});
