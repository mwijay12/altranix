import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { deleteAllFirestoreBriefs } from '../src/lib/server/delete-firestore-briefs.ts';

function mockFirestore(count, failBatch = 0) {
  const remaining = new Set(Array.from({ length: count }, (_, i) => String(i)));
  let commits = 0;
  return {
    remaining,
    collection(name) {
      assert.equal(name, 'briefs');
      return { limit(n) { return { async get() {
        const docs = [...remaining].slice(0, n).map(id => ({ ref: { id } }));
        return { docs, size: docs.length, empty: docs.length === 0 };
      } }; } };
    },
    batch() {
      const ids = [];
      return { delete(ref) { ids.push(ref.id); }, async commit() {
        if (++commits === failBatch) throw new Error('Firestore unavailable');
        for (const id of ids) remaining.delete(id);
      } };
    },
  };
}

test('wipe processes all Firestore batches, including more than 200 records', async () => {
  const db = mockFirestore(451);
  assert.equal(await deleteAllFirestoreBriefs(db), 451);
  assert.equal(db.remaining.size, 0);
});

test('wipe reports a failed batch instead of claiming success', async () => {
  const db = mockFirestore(250, 2);
  await assert.rejects(deleteAllFirestoreBriefs(db), /Firestore unavailable/);
  assert.equal(db.remaining.size, 50);
});

test('reduced-motion desktop hero includes labelled navigation to main pages', async () => {
  const source = await readFile('src/components/Journey.tsx', 'utf8');
  const nav = source.match(/<nav className=\{styles\.staticNav\}[\s\S]*?<\/nav>/)?.[0];
  assert.ok(nav?.includes('aria-label="Primary navigation"'));
  for (const path of ['/about', '/services', '/platforms', '/impact', '/pricing', '/process', '/contact']) {
    assert.ok(nav.includes(`href="${path}"`), path);
  }
  const css = await readFile('src/components/Journey.module.css', 'utf8');
  assert.match(css, /@media\(min-width:1024px\) and \(prefers-reduced-motion:reduce\)\{\.staticNav\{display:flex\}/);
});
