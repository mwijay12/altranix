import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
test('public image sitemap references accessible, deduplicated media without demo routes', () => {
  const sitemap = read('src/app/sitemap.ts');
  assert.match(sitemap, /new URL\(url, `\$\{SITE_URL\}\/`\)/);
  assert.match(sitemap, /new Set\(urls\.map\(absolute\)\)/);
  assert.match(sitemap, /FOUNDERS\.map/);
  assert.match(sitemap, /"\/process"/);
  assert.doesNotMatch(sitemap, /"\/admin|"\/portal|"\/app-preview/);
  for (const name of ['discovery','design','engineering','launch','support']) assert.ok(existsSync(new URL(`../public/images/process-${name}.webp`, import.meta.url)));
});
