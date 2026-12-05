import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('home preserves four-pillars layout, SSR and measured scroll systems', () => {
  const page = read('src/components/AppSection.tsx');
  const css = read('src/components/AppSection.module.css');
  assert.match(page, /<CurrencySelector\s*\/>\s*<StaggerGroup className=\{styles.features\} stagger=\{STAGGER.base\}/);
  assert.match(page, /<HairlineDraw\s*\/>/);
  assert.match(page, /drumTrackRef\.current/);
  assert.match(page, /track\.dataset\.scrollReady = "true"/);
  assert.match(page, /scrollTrackRef=\{drumTrackRef\}/);
  assert.match(page, /\[\.96, 1\.03\]/);
  assert.match(page, /\["-3%", "3%"\]/);
  assert.match(page, /reduced \? 0 : index \* \.08/);
  assert.match(page, /hydrated && !reduced \? \{ pathLength: 0 \} : false/);
  assert.match(css, /overflow-x:\s*clip/);
  assert.doesNotMatch(css, /animation-timeline|view-timeline|overflow-x:\s*hidden/);
});
test('about retains its server component, SSR reveal and accessible caption rule', () => {
  const page = read('src/components/AboutIrisShowcase.tsx');
  const css = read('src/components/AboutIrisShowcase.module.css');
  assert.doesNotMatch(page, /["']use client["']/);
  assert.match(page, /<StaggerGroup/);
  assert.match(page, /<EditorialFrame className=\{styles.imageFrame\} parallax>/);
  assert.match(page, /<HairlineDraw className=\{styles.captionRule\}/);
  assert.doesNotMatch(css, /animation-timeline|view-timeline/);
  assert.match(css, /prefers-reduced-motion:no-preference/);
});
