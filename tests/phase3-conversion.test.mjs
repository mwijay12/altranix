import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('pricing has rolling prices and a lifecycle-managed observer bar', () => {
  const page = read('src/app/pricing/page.tsx');
  assert.match(page, /<AnimatedCurrency amount=\{pkg.priceTzs\}/);
  assert.match(page, /new IntersectionObserver/);
  assert.match(page, /observer\.observe\(estimator\)/);
  assert.match(page, /observer\.observe\(summary\)/);
  assert.match(page, /observer\.disconnect\(\)/);
  assert.match(page, /estimatorVisible && !summaryVisible/);
  assert.match(page, /id="estimator-summary"/);
  assert.match(page, /lg:sticky lg:top-24 self-start/);
  assert.match(page, /lg:hidden/);
  assert.doesNotMatch(page, /addEventListener\(["']scroll/);
});
test('contact feedback and route curtain respect reduced motion and shared timing', () => {
  const contact = read('src/app/contact/page.tsx'), route = read('src/components/RouteCurtain.tsx');
  assert.match(contact, /<Check className="h-3\.5 w-3\.5"/);
  assert.match(contact, /DURATION\.fast, ease: EASE_OUT/);
  assert.match(contact, /interactive brief requires JavaScript/);
  assert.doesNotMatch(contact, /Your brief stays on this device until you open WhatsApp/);
  assert.match(route, /DURATION\.ui \* 1000/);
  assert.match(route, /EASE_EXPO/);
  assert.match(route, /prefers-reduced-motion: reduce/);
  assert.match(route, /clearTimeout\(watchdog\.current\)/);
});
