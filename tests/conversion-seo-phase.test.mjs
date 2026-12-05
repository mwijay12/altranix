import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getBriefDefaults } from '../src/app/contact/brief-defaults.ts';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('package links preselect appropriate brief category and indicative range', () => {
  assert.deepEqual(getBriefDefaults('web-starter'), { typeIndex: 0, budgetIndex: 0 });
  assert.deepEqual(getBriefDefaults('pro-portal'), { typeIndex: 0, budgetIndex: 1 });
  assert.deepEqual(getBriefDefaults('custom-app'), { typeIndex: 1, budgetIndex: 1 });
  assert.deepEqual(getBriefDefaults('faida-pos'), { typeIndex: 3, budgetIndex: 2 });
  assert.deepEqual(getBriefDefaults('caretrack-erp'), { typeIndex: 4, budgetIndex: 3 });
  assert.deepEqual(getBriefDefaults('systems'), { typeIndex: 2, budgetIndex: 2 });
  assert.deepEqual(getBriefDefaults('unknown'), { typeIndex: 0, budgetIndex: 0 });
  const contact = read('src/app/contact/page.tsx');
  assert.match(contact, /if \(initialEst\) return initialEst/);
  assert.match(contact, /Habari Altraware! Name:/);
  assert.match(contact, /getBriefDefaults\(initialPkg\)/);
});
test('home structured data uses existing studio facts and escapes unsafe markup', () => {
  const home = read('src/app/page.tsx');
  assert.match(home, /application\/ld\+json/);
  assert.match(home, /SITE_INFO\.phone/);
  assert.match(home, /SITE_INFO\.email/);
  assert.match(home, /JSON\.stringify\(structuredData\)\.replace/);
  assert.match(read('src/lib/seo.ts'), /NEXT_PUBLIC_SITE_URL/);
});
