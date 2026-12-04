import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
test('hero seam uses an alpha dissolve over the existing background', () => {
  const shader = read('src/components/WebGLSeam.tsx');
  assert.match(shader, /float y=1\.0-uv\.y/);
  assert.match(shader, /sin\(y\*3\.14159265\)/);
  assert.match(shader, /smoothstep\(\.08,\.92,y\+wave\*envelope\)/);
  assert.match(shader, /vec4\(finalColor\*alpha,alpha\)/);
  assert.match(shader, /premultipliedAlpha: true/);
  assert.doesNotMatch(shader, /vec3 warm=/);
  const journey = read('src/components/Journey.tsx');
  assert.ok(journey.indexOf('<WebGLSeam />') > journey.indexOf('<section ref={mobileHero}'));
  assert.ok(journey.indexOf('<WebGLSeam />') < journey.indexOf('<p className={styles.mobileStoryLine}>'));
});
