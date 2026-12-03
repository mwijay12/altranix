import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateEstimate } from '../src/app/pricing/estimate.ts';

test('project range includes 18 percent contingency only in upper bound', () => {
  assert.deepEqual(calculateEstimate(350000, false), { subtotal:350000, contingency:63000, vatLow:0, vatHigh:0, low:350000, high:413000 });
});
test('optional VAT applies to both ends including upper contingency', () => {
  assert.deepEqual(calculateEstimate(350000, true), { subtotal:350000, contingency:63000, vatLow:63000, vatHigh:74340, low:413000, high:487340 });
});
