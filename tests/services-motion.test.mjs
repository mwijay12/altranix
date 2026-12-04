import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addHeat, heatDecay, viewportProgress } from '../src/components/ui/pixel-heat-math.ts';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('heat brush is bounded, accumulates strokes and decays exponentially', () => {
  const grid = new Float32Array(100);
  addHeat(grid, 10, 10, 3, 3, 3);
  assert.equal(grid[33], 1);
  assert.ok(grid[34] > grid[36]);
  const first = grid[33];
  addHeat(grid, 10, 10, 8, 8, 3);
  assert.equal(grid[33], first);
  assert.equal(grid[88], 1);
  assert.ok(Math.abs(heatDecay(.7) - Math.exp(-1)) < 1e-10);
  assert.equal(heatDecay(0), 1);
});

test('viewport wave progresses into view and clamps at its endpoints', () => {
  assert.equal(viewportProgress(800, 200, 800), 0);
  assert.equal(viewportProgress(300, 200, 800), .5);
  assert.equal(viewportProgress(-200, 200, 800), 1);
  assert.equal(viewportProgress(-500, 200, 800), 1);
});

test('services retains touch scrolling, motion fallbacks and interactive selector', () => {
  const hero = read('src/components/ui/kiln-pixel-heat-hero.tsx');
  const css = read('src/components/ui/kiln-pixel-heat-hero.module.css');
  const page = read('src/app/services/page.tsx');
  assert.match(css, /touch-action:pan-y/);
  assert.match(hero, /"pointerdown", ignite, \{ passive: true \}/);
  assert.match(hero, /"touchmove", onTouchMove, \{ passive: true \}/);
  assert.match(hero, /IntersectionObserver/);
  assert.match(hero, /document.hidden/);
  assert.match(hero, /Math.min\(window.devicePixelRatio \|\| 1, 1.5\)/);
  assert.match(hero, /const playing = !reduced/);
  assert.match(page, /layoutId=\{reduced \? undefined : "active-craft-card"\}/);
  assert.match(page, /AnimatePresence mode="wait"/);
  assert.match(page, /<EditorialFrame parallax/);
  assert.doesNotMatch(page, /transition-all/);
});
