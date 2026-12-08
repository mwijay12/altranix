import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { verifiedEmail, recentAdminAuthentication } from '../src/lib/server/token-policy.ts';
import { persistFirestoreBrief } from '../src/lib/server/firestore-brief-write.ts';
import { createSignedSession, verifySignedSession } from '../src/lib/server/admin-session.ts';

test('verified emails and a fresh interactive authentication are required', () => {
  assert.equal(verifiedEmail({email: ' Admin@Example.com ', email_verified: true}), 'admin@example.com');
  assert.equal(verifiedEmail({email: 'victim@example.com', email_verified: false}), null);
  assert.equal(verifiedEmail({email: 'victim@example.com'}), null);
  const now = 2_000_000_000_000;
  assert.equal(recentAdminAuthentication(now / 1000, now), true);
  assert.equal(recentAdminAuthentication(now / 1000 - 599, now), true);
  assert.equal(recentAdminAuthentication(now / 1000 - 600, now), false);
  assert.equal(recentAdminAuthentication(now / 1000 + 1, now), false);
  assert.equal(recentAdminAuthentication(undefined, now), false);
});

test('Firebase-backed browser session cannot extend beyond original authentication', () => {
  const now = 2_000_000_000_000;
  const expiration = now + 1000;
  const cookie = createSignedSession('test-secret', now, expiration);
  assert.equal(verifySignedSession(cookie, 'test-secret', now), expiration);
  assert.equal(verifySignedSession(cookie, 'test-secret', expiration), null);
  assert.throws(() => createSignedSession('test-secret', now, now + 600_001));
});

test('brief persistence waits for Firestore and propagates failures', async () => {
  let written = false;
  const record = { id: 'brief-test' };
  const db = { collection(name) { assert.equal(name, 'briefs'); return { doc(id) { assert.equal(id, record.id); return { async set(value) { assert.equal(value, record); written = true; } }; } }; } };
  await persistFirestoreBrief(db, record);
  assert.equal(written, true);
  const broken = { collection() { return { doc() { return { async set() { throw new Error('offline'); } }; } }; } };
  await assert.rejects(persistFirestoreBrief(broken, record), /offline/);
});

test('Firebase rules, portal, Android client and sitemap use the guarded paths', async () => {
  const [rules, portal, mobile, admin, sitemap, storage] = await Promise.all([
    'firebase/firestore.rules', 'src/app/api/portal/briefs/route.ts', 'flutter_app/lib/altraware_api.dart', 'flutter_app/lib/admin_preview.dart', 'src/app/sitemap.ts', 'src/lib/server/briefs-store.ts',
  ].map(file => readFile(file, 'utf8')));
  assert.match(rules, /email_verified == true/);
  assert.match(rules, /auth_time \+ 600/);
  assert.match(portal, /verifiedEmail\(decoded\)/);
  assert.match(storage, /await persistFirestoreBrief/);
  assert.match(storage, /NODE_ENV === "production"/);
  assert.match(mobile, /api\.cloudinary\.com/);
  assert.match(mobile, /static const String baseUrl/);
  assert.match(admin, /!item\.editable/);
  assert.match(sitemap, /getMediaOverrides/);
  assert.match(sitemap, /force-dynamic/);
});
