import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('pricing motion has accessible final values and reduced-motion paths', () => {
  const page = read('src/app/pricing/page.tsx');
  const currency = read('src/components/AnimatedCurrency.tsx');
  const controls = read('src/components/CurrencySelector.tsx');
  assert.match(page, /layoutId="pricing-tab-pill"/);
  assert.match(controls, /layoutId="pricing-currency-pill"/);
  assert.match(page, /AnimatePresence mode="wait"/);
  assert.match(page, /aria-expanded=\{isOpen\} aria-controls=/);
  assert.match(currency, /useSpring/);
  assert.match(currency, /if \(reduced\) value.jump\(target\)/);
  assert.match(currency, /sr-only/);
  assert.doesNotMatch(page, /transition-all/);
});
test('contact step transitions retain focus, consent and motion fallbacks', () => {
  const page = read('src/app/contact/page.tsx');
  const css = read('src/app/contact/contact.module.css');
  assert.match(page, /AnimatePresence mode="wait" custom=\{direction\}/);
  assert.match(page, /headingRef.current\?\.focus\(\{ preventScroll: true \}\)/);
  assert.match(page, /reduced \? 0 : 24 \* dir/);
  assert.match(page, /href="\/privacy"/); assert.match(page, /href="\/terms"/);
  assert.doesNotMatch(css, /animation-timeline/);
  assert.doesNotMatch(page, /transition-all/);
});
test('fonts, demo assets and legal/crawl hygiene remain local and explicit', () => {
  assert.doesNotMatch(read('src/app/globals.css') + read('src/app/layout.tsx'), /assets\.uberdesigner\.ai|instrument-serif/);
  assert.match(read('src/app/globals.css'), /TODO: Self-host Involve/);
  assert.match(read('src/app/privacy/page.tsx'), /Personal Data Protection Act 2022/);
  assert.match(read('src/app/terms/page.tsx'), /50% to start/);
  assert.match(read('src/components/RevealFooter.tsx'), /href: "\/privacy"/);
  assert.match(read('src/app/robots.ts'), /disallow: \["\/admin", "\/portal"\]/);
  for (const name of ['amour-sunrise','aperture-scroll','kiln-pixel-heat','pro-sign-in','svg-follow-scroll','text-scroll-reveal','wild-hunt-footer']) assert.equal(existsSync(new URL(`../src/components/ui/${name}-demo.tsx`, import.meta.url)), false);
});
