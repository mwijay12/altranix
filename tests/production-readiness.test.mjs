import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync, existsSync } from 'node:fs';
const text = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('large local artwork has been replaced by bounded WebP files', () => {
  for (const name of ['dar-retail-pos', 'dar-studio-engineers']) {
    const file = new URL(`../public/images/${name}.webp`, import.meta.url);
    assert.ok(statSync(file).size < 220 * 1024);
    assert.equal(readFileSync(file).subarray(8,12).toString(), 'WEBP');
    assert.equal(existsSync(new URL(`../public/images/${name}.png`, import.meta.url)), false);
  }
  assert.doesNotMatch(text('src/data/altraware.ts'), /dar-(retail-pos|studio-engineers)\.png/);
});
test('demo routes have an explicit server-side opt-out and remain absent from the sitemap', () => {
  for (const path of ['src/app/admin/layout.tsx', 'src/app/portal/page.tsx']) {
    const source = text(path);
    assert.match(source, /DISABLE_ADMIN_DEMO === "true"\) notFound\(\)/);
    assert.match(source, /dynamic = "force-dynamic"/);
    assert.doesNotMatch(source, /NODE_ENV/);
  }
  for (const path of ['src/app/admin/page.tsx', 'src/app/admin/workspace/page.tsx', 'src/app/admin/email-preview/page.tsx', 'src/app/portal/page.tsx']) {
    assert.match(text(path), /robots: \{ index: false, follow: false \}/);
  }
  const rules = text('firebase/firestore.rules');
  assert.match(rules, /isAltrawareAdmin\(\)/);
  assert.match(rules, /allow read, write: if false;/);
  const robots = text('src/app/robots.ts'), sitemap = text('src/app/sitemap.ts');
  assert.match(robots, /disallow: \["\/admin", "\/portal"\]/);
  assert.doesNotMatch(sitemap, /"\/admin|"\/portal/);
  assert.match(sitemap, /"\/privacy"/); assert.match(sitemap, /"\/terms"/);
});
test('brief acknowledgement begins unchecked and is required before preparation', () => {
  const contact = text('src/app/contact/page.tsx');
  assert.match(contact, /\[consent, setConsent\] = useState\(false\)/);
  assert.match(contact, /if \(!consent \|\| submitting\) return/);
  assert.match(contact, /disabled=\{!consent \|\| submitting\}/);
});
