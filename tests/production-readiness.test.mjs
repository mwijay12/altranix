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
test('demo administration is gated in production and absent from the sitemap', () => {
  assert.match(text('src/app/admin/layout.tsx'), /NODE_ENV === "production"\) notFound\(\)/);
  const robots = text('src/app/robots.ts'), sitemap = text('src/app/sitemap.ts');
  assert.match(robots, /disallow: \["\/admin", "\/portal"\]/);
  assert.doesNotMatch(sitemap, /"\/admin|"\/portal/);
  assert.match(sitemap, /"\/privacy"/); assert.match(sitemap, /"\/terms"/);
});
test('brief acknowledgement begins unchecked and is required before preparation', () => {
  const contact = text('src/app/contact/page.tsx');
  assert.match(contact, /\[consent, setConsent\] = useState\(false\)/);
  assert.match(contact, /if \(!consent\) return/);
  assert.match(contact, /disabled=\{!consent\}/);
});
