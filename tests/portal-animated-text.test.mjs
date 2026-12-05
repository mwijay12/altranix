import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('portal lettering responds to its actual scroll chapter on desktop and mobile', () => {
  const journey = read('src/components/Journey.tsx');
  const component = read('src/components/ui/animated-text.tsx');
  assert.match(journey, /setPortalTextActive\(latest >= \.86\)/);
  assert.match(journey, /active=\{portalTextActive\}/);
  assert.match(journey, /active=\{portalVisible\}/);
  assert.match(journey, /"your vision,"/);
  assert.match(journey, /"brought to life\."/);
  assert.match(component, /useReducedMotion/);
  assert.match(component, /className="sr-only">\{text\}/);
  assert.match(component, /aria-hidden="true"/);
  assert.match(component, /STAGGER\.cap/);
  assert.match(component, /initial=\{false\}/);
});
