import test from 'node:test';
import assert from 'node:assert/strict';
import { processSnakePath } from '../src/components/ui/process-snake.ts';

test('a single smooth snake travels through gaps and alternates around card sides', () => {
  const cards = [0, 1, 2, 3, 4].map(i => ({left: 100, right: 500, top: i * 200 + 25, bottom: i * 200 + 165}));
  const path = processSnakePath(560, 1020, cards);
  assert.match(path, /^M 110 6 C/);
  assert.equal((path.match(/\bM\b/g) ?? []).length, 1);
  assert.equal((path.match(/\bC\b/g) ?? []).length, 11);
  assert.match(path, /C 550.4 6, 550.4 195, 490 195/);
  assert.match(path, /C 49\.6 195, 49\.6 395, 110 395/);
});
test('empty or invalid geometry has no path', () => {
  assert.equal(processSnakePath(0, 100, []), '');
});
