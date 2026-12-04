import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
test('mobile workspace keeps navigation accessible and restores scrolling', () => {
  const source = read('src/components/ui/corbel-sales-dashboard.tsx');
  const css = read('src/components/ui/admin.module.css');
  assert.match(source, /aria-controls="admin-sidebar" aria-expanded=\{menu\}/);
  assert.match(source, /inert=\{mobile && !menu\}/);
  assert.match(source, /document\.body\.style\.overflow = previousOverflow/);
  assert.match(source, /className=\{s\.mobileLinks\}/);
  assert.match(source, /href="\/admin\/email-preview"/);
  assert.match(css, /@media screen and \(max-width:760px\)/);
  assert.match(css, /\.sidebar\{width:min\(300px,88vw\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
});
test('project rows and document forms adapt to narrow screens', () => {
  const source = read('src/components/ui/corbel-sales-dashboard.tsx');
  const css = read('src/components/ui/admin.module.css');
  for (const label of ['Service', 'Status', 'Value']) assert.match(source, new RegExp(`data-label="${label}"`));
  assert.match(css, /\.tablePanel tr\{display:grid/);
  assert.match(css, /\.form\{grid-template-columns:minmax\(0,1fr\)\}/);
  assert.match(css, /\.taskRow\{display:grid/);
  assert.match(css, /max-height:calc\(100dvh - 24px\)/);
  assert.match(css, /font-size:16px/);
});
