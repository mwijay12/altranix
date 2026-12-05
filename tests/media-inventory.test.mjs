import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('media catalogue remains explicitly read-only and demo-gated', () => {
  const page = read('src/app/admin/media/page.tsx');
  const component = read('src/components/ui/admin-media-inventory.tsx');
  const inventory = read('src/data/media-inventory.ts');
  assert.match(page, /index: false, follow: false/);
  assert.match(component, /Read-only demo/);
  assert.match(component, /does not upload, replace or delete/);
  assert.doesNotMatch(component, /type="file"|fetch\(/);
  assert.match(inventory, /id: "favicon"/);
  assert.match(inventory, /PROJECTS\.flatMap/);
  assert.match(inventory, /SERVICES\.flatMap/);
  assert.match(read('src/app/admin/layout.tsx'), /DISABLE_ADMIN_DEMO/);
  assert.match(read('firebase/firestore.rules'), /allow read, write: if false/);
});
