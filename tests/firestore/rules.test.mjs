import { before, after, beforeEach, test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

let env;
const adminEmail = 'altrawaretechnology@gmail.com';
const now = () => Math.floor(Date.now() / 1000);
const token = (overrides = {}) => ({ email: adminEmail, email_verified: true, auth_time: now(), ...overrides });
const dbFor = claims => env.authenticatedContext('test-user', claims).firestore();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-altraware-rules',
    firestore: { rules: await readFile('firebase/firestore.rules', 'utf8') },
  });
});
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async context => {
    await setDoc(doc(context.firestore(), 'briefs/example'), {name: 'Test User', email: 'client@example.com', phone: '123456', projectType: 'Web'});
    await setDoc(doc(context.firestore(), 'site_media/example'), {url: 'https://example.com/image.jpg'});
  });
});
after(async () => { if (env) await env.cleanup(); });

test('public can read media but cannot read briefs or modify media', async () => {
  const db = env.unauthenticatedContext().firestore();
  await assertSucceeds(getDoc(doc(db, 'site_media/example')));
  await assertFails(getDoc(doc(db, 'briefs/example')));
  await assertFails(setDoc(doc(db, 'site_media/example'), {url: 'https://example.com/new.jpg'}));
});

test('verified allowlisted admin can read and manage correctly shaped records', async () => {
  const db = dbFor(token());
  await assertSucceeds(getDoc(doc(db, 'briefs/example')));
  await assertSucceeds(setDoc(doc(db, 'site_media/example'), {url: 'https://example.com/new.jpg'}));
  await assertFails(setDoc(doc(db, 'site_media/example'), {url: 'javascript:alert(1)'}));
  await assertSucceeds(deleteDoc(doc(db, 'briefs/example')));
  await assertFails(getDoc(doc(db, 'unlisted/private')));
});

test('unverified, expired, future, missing-auth-time and non-admin users are denied', async () => {
  const cases = [
    token({ email_verified: false }), token({ auth_time: now() - 600 }),
    token({ auth_time: now() + 60 }), token({ email: 'other@example.com' }),
  ];
  const missing = token();
  delete missing.auth_time;
  cases.push(missing);
  for (const claims of cases) {
    const db = dbFor(claims);
    await assertFails(getDoc(doc(db, 'briefs/example')));
    await assertFails(deleteDoc(doc(db, 'site_media/example')));
  }
});
