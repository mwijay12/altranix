import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readCloudWorkspace, writeCloudWorkspace, WorkspaceConflict } from '../../src/lib/server/workspace-store.ts';

const app = initializeApp({projectId: 'demo-altraware-workspace'}, 'workspace-integration');
const db = getFirestore(app);
const key = randomBytes(32);
after(async () => { await db.collection('admin_workspace').doc('studio').delete(); await deleteApp(app); });

test('emulator persists encrypted workspace across reads and protects concurrent edits', async () => {
  const ref = db.collection('admin_workspace').doc('studio');
  await ref.delete();
  const json = JSON.stringify({clients:[{name:'Confidential client'}]});
  assert.equal(await writeCloudWorkspace(db, key, 0, json, 'mutation-initial-0001'), 1);
  assert.deepEqual(await readCloudWorkspace(db, key), {revision: 1, workspaceJson: json});
  const stored = (await ref.get()).data();
  assert.ok(!JSON.stringify(stored).includes('Confidential client'));
  const edits = await Promise.allSettled([
    writeCloudWorkspace(db, key, 1, '{"edit":"one"}', 'mutation-device-one-0001'),
    writeCloudWorkspace(db, key, 1, '{"edit":"two"}', 'mutation-device-two-0001'),
  ]);
  assert.equal(edits.filter(x => x.status === 'fulfilled').length, 1);
  const rejected = edits.find(x => x.status === 'rejected');
  assert.ok(rejected.reason instanceof WorkspaceConflict);
  assert.equal((await readCloudWorkspace(db, key)).revision, 2);
});
