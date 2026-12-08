import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createSignedSession, verifySignedSession, SESSION_TTL_MS } from '../src/lib/server/admin-session.ts';

test('admin session expires exactly ten minutes after login and rejects tampering and legacy tokens', () => {
  const now = 1_900_000_000_000, key = 'test-secret';
  const token = createSignedSession(key, now);
  assert.equal(SESSION_TTL_MS, 600_000);
  assert.equal(verifySignedSession(token, key, now + 599_999), now + 600_000);
  assert.equal(verifySignedSession(token, key, now + 600_000), null);
  assert.equal(verifySignedSession(token + 'x', key, now), null);
  assert.equal(verifySignedSession(token, 'wrong', now), null);
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp: now + 604800000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', key).update(payload).digest('base64url');
  assert.equal(verifySignedSession(`${payload}.${sig}`, key, now), null);
});

test('media uploads are authenticated, persisted and wired to the live page provider', async () => {
  const read = path => readFile(path, 'utf8');
  const [sign, store, api, provider, inventory] = await Promise.all([
    read('src/app/api/media/sign/route.ts'), read('src/lib/server/media-store.ts'), read('src/app/api/media/route.ts'), read('src/components/ManagedMedia.tsx'), read('src/components/ui/admin-media-inventory.tsx'),
  ]);
  assert.match(sign, /isAdminAuthenticated\(\)/);
  assert.match(sign, /getMediaOverrides\(\)/);
  assert.match(store, /await db\.collection\("site_media"\)\.doc\(placementId\)\.set/);
  assert.doesNotMatch(store, /doc\(placementId\)\.set\([^\n]+\.catch/);
  assert.match(api, /getCloudinaryAsset\(publicId\)/);
  assert.match(provider, /onSnapshot\(/);
  assert.match(provider, /5000/);
  assert.match(inventory, /api\.cloudinary\.com\/v1_1/);
});
