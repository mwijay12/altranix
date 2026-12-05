import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('motion primitives preserve server visibility, reduced motion and a capped stagger', () => {
  const s = read('src/components/ui/kinetic-primitives.tsx');
  for (const name of ['MaskedLineReveal', 'HairlineDraw', 'EditorialFrame', 'StaggerGroup', 'StaggerItem']) assert.match(s, new RegExp(`export function ${name}`));
  assert.match(s, /useSyncExternalStore/);
  assert.match(s, /useReducedMotion/);
  assert.match(s, /Math\.min\(index \* stagger, \.33\)/);
  assert.match(s, /initial=\{enabled \?/);
});

test('about aperture is available on mobile with reduced motion and no-script fallbacks', () => {
  const s = read('src/components/ui/aperture-scroll-hero.tsx');
  assert.match(read('src/components/ui/aperture-scroll-hero.module.css'), /height:165svh/);
  assert.match(s, /scrollYProgress.set/);
  assert.match(s, /flex-col.*md:flex-row/);
  assert.match(s, /aperture-stage sticky top-0 flex/);
  assert.match(s, /motion-reduce:hidden/);
  assert.match(s, /motion-reduce:block/);
  assert.match(s, /<noscript>/);
  assert.match(s, /orientationchange/);
  const about = read('src/app/about/page.tsx');
  assert.match(about, /<IrisScroll/); assert.match(about, /<AboutIrisShowcase/);
  assert.match(about, /<EditorialFrame parallax/);
});

test('motion components use one import entry point without transition-all', () => {
  for (const path of ['src/components/ui/scroll-choreography.tsx', 'src/components/ui/svg-follow-scroll.tsx', 'src/components/ui/text-scroll-reveal.tsx', 'src/components/ui/kinetic-primitives.tsx', 'src/components/ui/aperture-scroll-hero.tsx']) {
    const s = read(path);
    assert.match(s, /from "motion\/react"/);
    assert.doesNotMatch(s, /transition-all/);
  }
});
