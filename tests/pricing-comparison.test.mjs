import test from 'node:test';
import assert from 'node:assert/strict';
import { PACKAGE_COPY, COMPARISON_FAQ } from '../src/app/pricing/package-copy.ts';
import { PACKAGES } from '../src/data/altraware.ts';

test('both package categories retain prices and have concise comparison copy', () => {
  assert.deepEqual(PACKAGES.websites.map(p => p.priceTzs), [350000, 550000, 750000]);
  for (const item of [...PACKAGES.websites, ...PACKAGES.systems]) {
    assert.ok(PACKAGE_COPY[item.id], item.id);
    assert.ok(PACKAGE_COPY[item.id].features.length <= 5);
    assert.ok(item.features.length && item.complimentary.length);
  }
  assert.equal(PACKAGE_COPY['pro-portal'].prefix, 'From');
  assert.equal(COMPARISON_FAQ.length, 4);
});

test('package data exposes compact, outcome-led tiers and consistent pricing details', () => {
  assert.deepEqual(PACKAGES.systems.map(p => p.priceTzs), [800000, 1200000, 3000000]);
  for (const pkg of [...PACKAGES.websites, ...PACKAGES.systems]) {
    assert.equal(pkg.features.length, 5);
    assert.ok(pkg.timeline && pkg.description && pkg.audience && pkg.cta);
    assert.ok(pkg.features.every(feature => !feature.includes('\n')));
  }
  assert.equal(PACKAGES.websites[1].inheritsFrom, 'Everything in Starter, plus:');
  assert.equal(PACKAGES.websites[2].fromPrice, true);
});

test('pricing uses one currency selector, conditional exchange note and support links', async () => {
  const { readFileSync } = await import('node:fs');
  const page = readFileSync(new URL('../src/app/pricing/page.tsx', import.meta.url), 'utf8');
  assert.equal((page.match(/<CurrencySelector\s*\/>/g) || []).length, 1);
  assert.match(page, /currency === "USD" &&/);
  assert.match(page, /support-\$\{plan\.id\}/);
  assert.match(page, /Scope flexibility buffer/);
  assert.doesNotMatch(page, /Includes Complimentary/);
});
