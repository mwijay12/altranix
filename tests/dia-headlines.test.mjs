import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('Dia-inspired sweeps only enhance the two requested headings', () => {
  const services = read('src/app/services/page.tsx');
  const impact = read('src/app/impact/page.tsx');
  const effect = read('src/components/ui/dia-text.tsx');
  assert.match(services, /text="Websites, apps\."/);
  assert.match(services, /text="And systems that work\."/);
  assert.match(impact, /text="Work made for"/);
  assert.match(impact, /text="the people who use it\."/);
  assert.match(effect, /aria-hidden="true"/);
  assert.match(effect, /useReducedMotion/);
  assert.match(effect, /clipPath/);
  assert.doesNotMatch(effect, /animate=\{\{\s*width/);
});
