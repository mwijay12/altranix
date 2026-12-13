import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { encryptWorkspace, decryptWorkspace, workspaceDigest } from '../src/lib/server/workspace-crypto.ts';
import { readCloudWorkspace, writeCloudWorkspace, WorkspaceConflict } from '../src/lib/server/workspace-store.ts';

function mockDatabase() {
  let record;
  const snapshot = () => ({exists: record !== undefined, data: () => record});
  const ref = { get: async () => snapshot() };
  return {
    collection(name) { assert.equal(name, 'admin_workspace'); return { doc(id) { assert.equal(id, 'studio'); return ref; } }; },
    async runTransaction(run) { return run({ get: async () => snapshot(), set(_ref, data) { record = data; } }); },
    raw: () => record,
  };
}

test('encrypted workspace hides content and rejects wrong keys and tampering', () => {
  const key = randomBytes(32), text = '{"client":"Private data"}';
  const first = encryptWorkspace(text, key), second = encryptWorkspace(text, key);
  assert.notDeepEqual(first, second);
  assert.equal(decryptWorkspace(first, key), text);
  assert.ok(!JSON.stringify(first).includes('Private data'));
  assert.throws(() => decryptWorkspace(first, randomBytes(32)));
  assert.throws(() => decryptWorkspace({...first, tag: Buffer.alloc(16).toString('base64')}, key));
  assert.equal(workspaceDigest(text, key), workspaceDigest(text, key));
  assert.notEqual(workspaceDigest(text, key), workspaceDigest(text, randomBytes(32)));
});

test('cloud storage persists encrypted data, retries idempotently and rejects stale writes', async () => {
  const db = mockDatabase(), key = randomBytes(32);
  const a = '{"studio":"one"}', b = '{"studio":"two"}';
  assert.deepEqual(await readCloudWorkspace(db, key), {revision: 0, workspaceJson: null});
  assert.equal(await writeCloudWorkspace(db, key, 0, a, 'mutation-000000001'), 1);
  assert.equal(await writeCloudWorkspace(db, key, 0, a, 'mutation-000000001'), 1);
  assert.deepEqual(await readCloudWorkspace(db, key), {revision: 1, workspaceJson: a});
  assert.ok(!JSON.stringify(db.raw()).includes(a));
  await assert.rejects(writeCloudWorkspace(db, key, 0, b, 'mutation-000000002'), WorkspaceConflict);
  assert.equal(await writeCloudWorkspace(db, key, 1, b, 'mutation-000000002'), 2);
  await assert.rejects(writeCloudWorkspace(db, key, 0, a, 'mutation-000000001'), WorkspaceConflict);
  assert.deepEqual(await readCloudWorkspace(db, key), {revision: 2, workspaceJson: b});
  await assert.rejects(readCloudWorkspace(db, randomBytes(32)));
});

test('storage errors never report a successful save', async () => {
  const db = mockDatabase();
  db.runTransaction = async () => { throw new Error('offline'); };
  await assert.rejects(writeCloudWorkspace(db, randomBytes(32), 0, '{}', 'mutation-000000001'), /offline/);
});

test('a document logo and language survive encrypted workspace save and reload',async()=>{
 const {isWorkspace,normalizeDocument}=await import('../src/components/ui/admin-data.ts');
 const logo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
 const doc={id:'q',number:'INV-1',clientId:'c',project:'Website',description:'Service',amount:100,date:'2026-12-06',terms:'Masharti',clientLogo:logo,language:'sw'};
 const workspace={studio:'Studio',theme:'light',clients:[],projects:[],quotes:[doc]};assert.equal(isWorkspace(workspace),true);
 const db=mockDatabase(),key=randomBytes(32);
 await writeCloudWorkspace(db,key,0,JSON.stringify(workspace),'mutation-000000003');
 const result=JSON.parse((await readCloudWorkspace(db,key)).workspaceJson);
 assert.equal(normalizeDocument(result.quotes[0]).clientLogo,logo);
 assert.equal(normalizeDocument(result.quotes[0]).language,'sw');
 assert.ok(!JSON.stringify(db.raw()).includes(logo));
});
