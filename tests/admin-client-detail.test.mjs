import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
test('client cards expand accessibly without replacing their actions', () => {
  const dashboard = read('src/components/ui/corbel-sales-dashboard.tsx');
  const detail = read('src/components/ui/admin-client-detail.tsx');
  assert.match(dashboard, /aria-haspopup="dialog"/);
  assert.match(dashboard, /client-card-\$\{c\.id\}/);
  assert.match(dashboard, /aria-label=\{`Edit \$\{c\.organisation\}`\}/);
  assert.match(dashboard, /aria-label=\{`Delete \$\{c\.organisation\}`\}/);
  assert.match(detail, /dialog\?\.showModal\(\)/);
  assert.match(detail, /onCancel=\{event/);
  assert.match(detail, /reduced \? undefined : `client-card-/);
  assert.match(detail, /document\.body\.style\.overflow = previousOverflow/);
});
