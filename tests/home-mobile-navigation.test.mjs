import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('home shares one mobile header rather than repeating it in story chapters', () => {
  const shell = read('src/components/HomeJourneyShell.tsx');
  const journey = read('src/components/Journey.tsx');
  const header = read('src/components/HomeMobileHeader.tsx');
  assert.equal((shell.match(/<HomeMobileHeader\s*\/>/g) ?? []).length, 1);
  assert.doesNotMatch(journey, /className=\{styles\.mobileTop\}/);
  assert.ok(header.indexOf('className={styles.cta}') < header.indexOf('<MobileMenu pathname="/" extended iconOnly'));
  assert.match(read('src/components/AppSection.module.css'), /@media\(max-width:760px\)\{\.stickyBar\{display:none\}\}/);
});

test('mobile story offers welcome on first visit and price controls are visible on price pages', () => {
  const journey = read('src/components/Journey.tsx');
  const mobile = journey.slice(journey.indexOf('<div className={styles.mobileStory}>'), journey.indexOf('<section className={styles.staticHero}'));
  assert.match(mobile, /<section ref=\{mobileHero\} id="mobile-brand-story"/);
  assert.match(mobile, /returning === false && <section className=\{styles.mobileIntro\}/);
  assert.match(journey, /useScroll\(\{ target: mobileHero/);
  assert.match(read('src/app/pricing/page.tsx'), /<CurrencySelector\s*\/>/);
  assert.match(read('src/app/services/page.tsx'), /<CurrencySelector\s*\/>/);
  assert.match(read('src/components/Providers.tsx'), /saved === "USD" \? "USD" : "TZS"/);
});
