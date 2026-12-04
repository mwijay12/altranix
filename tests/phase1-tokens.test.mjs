import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EASE_EXPO, EASE_OUT, SPRING_SNAPPY, SPRING_SOFT, DURATION, STAGGER, VIEWPORT_ONCE } from '../src/lib/motion.ts';
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
function lum(hex) { return hex.match(/../g).map(c => parseInt(c,16)/255).map(c => c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4).reduce((v,c,i) => v + c * [.2126,.7152,.0722][i],0); }
function ratio(a,b) { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); }
test('contrast tokens include an AA-safe dark fill for white text', () => {
  const css = read('src/app/globals.css');
  for (const token of ['--accent-terracotta: #b83214', '--accent-fill: #c93a18', '--accent-terracotta: #ff784e', '--accent-fill: #d9411d', '--accent-fill-on-white: #d4401c', '--accent-fill-hover: #b83214']) assert.ok(css.includes(token));
  for (const [a,b] of [['b83214','f7f5f0'],['c93a18','ffffff'],['ff784e','060709'],['ff784e','0e1116'],['d4401c','ffffff'],['b83214','ffffff']]) assert.ok(ratio(a,b) >= 4.5, `${a} on ${b}`);
  assert.ok(ratio('d9411d','ffffff') < 4.5);
});
test('motion configuration is shared and legacy page effects are opt-in', () => {
  assert.deepEqual(EASE_EXPO,[.16,1,.3,1]); assert.deepEqual(EASE_OUT,[.22,1,.36,1]);
  assert.equal(SPRING_SNAPPY.stiffness,360); assert.equal(SPRING_SOFT.stiffness,260);
  assert.equal(DURATION.line,.65); assert.equal(STAGGER.cap,.36); assert.equal(VIEWPORT_ONCE.amount,.25);
  for (const file of ['src/components/ui/kinetic-primitives.tsx','src/components/CurrencySelector.tsx','src/app/pricing/page.tsx','src/app/contact/page.tsx','src/app/impact/page.tsx','src/app/services/page.tsx']) assert.match(read(file), /from "@\/lib\/motion"/);
  const css = read('src/components/PageMotion.module.css');
  assert.doesNotMatch(css, /\.page section > div|\.page article/);
  assert.match(css, /\.revealSection/); assert.match(css, /\.revealArticle/);
});
