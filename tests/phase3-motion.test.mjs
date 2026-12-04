import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('mobile aperture uses a measured, passive scroll runway with fallback viewport units', () => {
  const component = read('src/components/ui/aperture-scroll-hero.tsx');
  const css = read('src/components/ui/aperture-scroll-hero.module.css');
  assert.match(component, /rect.height - stage.offsetHeight/);
  assert.match(component, /addEventListener\("scroll", schedule, \{ passive: true \}\)/);
  assert.match(component, /removeEventListener\("scroll", schedule\)/);
  assert.match(component, /flex-col.*md:flex-row/);
  assert.match(css, /height:165vh/);
  assert.match(css, /height:165svh/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.doesNotMatch(component, /aperture-section[^\n]*overflow-x-hidden/);
});

test('cross-device product media and filter animations use motion without CSS view timelines', () => {
  const wrap = read('src/components/ui/scroll-choreography.tsx');
  const impact = read('src/app/impact/page.tsx');
  const platforms = read('src/app/platforms/page.tsx');
  assert.match(wrap, /transformPerspective: 1200/);
  assert.match(wrap, /export function WorkApertureMedia/);
  assert.match(wrap, /export function ScrollSpin/);
  assert.match(impact, /layoutId=\{reduced \? undefined : "impact-category-pill"\}/);
  assert.match(impact, /AnimatePresence mode="popLayout"/);
  assert.match(platforms, /<ScrollSpin/);
  for (const path of ['src/app/impact/impact.module.css', 'src/app/platforms/platforms.module.css']) assert.doesNotMatch(read(path), /animation-timeline/);
});

test('project detail dialog is labelled by its own project heading', () => {
  const impact = read('src/app/impact/page.tsx');
  assert.equal((impact.match(/id="project-dialog-title"/g) || []).length, 1);
  assert.match(impact, /aria-labelledby="project-dialog-title"/);
  assert.match(impact, /id="project-dialog-title"[^>]*>\s*\{selectedProject.title\}/);
  assert.doesNotMatch(impact, /id="project-dialog-title"[^>]*>\s*Support that stays/);
});
