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
test('the reveal starts after the curtain and leaves SSR and reduced motion readable', () => {
  const effect = read('src/components/ui/dia-text.tsx');
  const css = read('src/components/ui/dia-text.module.css');
  assert.match(effect, /useSyncExternalStore/);
  assert.match(effect, /DURATION\.line \+ STAGGER\.base \+ delay/);
  assert.match(effect, /<span className=\{styles\.base\}>\{text\}<\/span>/);
  assert.match(effect, /useInView\(ref/);
  assert.doesNotMatch(effect, /aria-label=\{text\}/);
  assert.match(css, /#8755e8/);
  assert.doesNotMatch(read('src/app/services/page.tsx').split('What we build · Tunachojenga')[1].split('</h1>')[0], /MaskedLineReveal/);
  assert.doesNotMatch(read('src/app/impact/page.tsx').split('Our work · Kazi zetu')[1].split('</h1>')[0], /MaskedLineReveal/);
});
