import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
function luminance(hex) {
  return hex.match(/../g).map(c => parseInt(c,16)/255).map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4).reduce((sum, x, i) => sum + x * [.2126,.7152,.0722][i], 0);
}
const contrast = (a,b) => { const [x,y] = [luminance(a),luminance(b)].sort((m,n) => n-m); return (x+.05)/(y+.05); };
test('home pillars, reveal wrappers and metric strokes retain mobile support', () => {
  const page = read('src/components/AppSection.tsx'), css = read('src/components/AppSection.module.css');
  assert.match(page, /<CurrencySelector\s*\/>\s*<StaggerGroup className=\{styles.features\}/);
  assert.match(page, /CORE_PILLARS\.map/); assert.match(page, /<DrawnMetricLine\s*\/>/);
  assert.match(page, /useScroll/); assert.match(page, /useReducedMotion/);
  assert.doesNotMatch(css, /animation-timeline|view-timeline/);
  assert.match(css, /\.features\s*\{\s*grid-template-columns:\s*1fr/);
});
test('font, privacy, pricing and accessible CTA tokens stay consistent', () => {
  const tokens = read('src/app/globals.css'), font = read('src/styles/melune-tokens.css');
  assert.match(font, /--font-involve: "Plus Jakarta Sans", Arial, sans-serif/);
  assert.match(tokens, /--accent-fill: #d9411d/);
  assert.ok(contrast('b83214','f7f5f0') >= 4.5);
  assert.ok(contrast('c93a18','ffffff') >= 4.5);
  assert.ok(contrast('d4401c','ffffff') >= 4.5);
  assert.ok(contrast('ff784e','060709') >= 4.5);
  assert.doesNotMatch(read('src/app/contact/page.tsx'), /Your brief stays on this device until you open WhatsApp/);
  const pricing = read('src/app/pricing/page.tsx');
  assert.match(pricing, /lg:sticky lg:top-24 self-start/);
  assert.doesNotMatch(pricing, /height: "auto"/);
  assert.doesNotMatch(read('src/app/pricing/pricing.module.css'), /#e85d2a/i);
});
test('about showcase uses cross-device motion without desktop-only timeline', () => {
  const page = read('src/components/AboutIrisShowcase.tsx');
  assert.match(page, /<EditorialFrame className=\{styles.imageFrame\} parallax>/);
  assert.match(page, /MaskedLineReveal/);
  assert.doesNotMatch(read('src/components/AboutIrisShowcase.module.css'), /animation-timeline/);
});
