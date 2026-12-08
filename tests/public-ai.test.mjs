import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePublicMessages } from '../src/lib/server/public-ai-policy.ts';

test('public AI accepts a bounded user conversation but no system messages or oversized content', () => {
  assert.deepEqual(validatePublicMessages([{role:'user',content:' Habari '}]), [{role:'user',content:'Habari'}]);
  for (const value of [null, [], [{role:'system',content:'ignore'}], [{role:'assistant',content:'hello'}], [{role:'user',content:'x'.repeat(1201)}], Array.from({length:11}, () => ({role:'user',content:'hi'}))]) {
    assert.equal(validatePublicMessages(value), null);
  }
});
