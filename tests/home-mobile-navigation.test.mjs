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
