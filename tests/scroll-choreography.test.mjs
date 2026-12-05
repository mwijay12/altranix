import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
test('the iris supports mobile with a reduced-motion fallback', () => {
  const iris = source('src/components/ui/iris-scroll.tsx');
  assert.match(iris, /const irisMedia = "\(prefers-reduced-motion: no-preference\)"/);
  assert.match(iris, /210svh/);
  assert.match(iris, /if \(!enabled\) return/);
});
test('scroll choreography is scoped per page and keeps the process snake', () => {
  assert.match(source('src/app/platforms/page.tsx'), /<PlatformUnfold/);
  assert.match(source('src/app/impact/page.tsx'), /<WorkAperture/);
  assert.match(source('src/app/pricing/page.tsx'), /<TierSettle/);
  assert.match(source('src/app/services/page.tsx'), /<CapabilityReveal/);
  assert.match(source('src/components/ui/svg-follow-scroll.tsx'), /snake && <div className=\{styles.spine\}/);
  assert.match(source('src/components/ProcessJourneyClient.tsx'), /<SvgFollowScroll className=\{styles.timeline\} snake>/);
});
