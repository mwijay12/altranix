import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
test('opening has an accessible drawing and a more visible aurora', () => {
  const journey = read('src/components/Journey.tsx');
  const greeting = read('src/components/ui/apple-hello-effect.tsx');
  assert.match(journey, /Welcome to Altraware/);
  assert.match(journey, /<WelcomeDrawEffect/);
  assert.match(journey, /layers=\{2\}/);
  assert.match(greeting, /pathLength: 1/);
  assert.match(greeting, /useReducedMotion/);
});
test('welcome drawing waits for the preloader to leave', () => {
  const greeting = read('src/components/ui/apple-hello-effect.tsx');
  const preloader = read('src/components/ui/amour-sunrise-preloader.tsx');
  assert.match(preloader, /data-home-intro-preloader/);
  assert.match(preloader, /!visible && !loop.*altraware:intro-complete/);
  assert.match(greeting, /useSyncExternalStore\(subscribeIntro, introComplete/);
  assert.match(greeting, /reduced \|\| ready \? \{ pathLength: 1/);
  assert.match(greeting, /removeEventListener\("altraware:intro-complete"/);
});
