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
