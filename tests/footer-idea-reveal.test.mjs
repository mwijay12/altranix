import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('footer preserves its headline while revealing it accessibly', () => {
 const footer = read('src/components/ui/wild-hunt-footer.tsx');
 const effect = read('src/components/ui/vertical-cut-reveal.tsx');
 assert.match(footer, /<VerticalCutReveal>Good ideas deserve<\/VerticalCutReveal>/);
 assert.match(footer, /great engineering\./);
 assert.match(footer, /whileHover=\{reduced \? undefined/);
 assert.match(effect, /useReducedMotion/);
 assert.match(effect, /aria-label=\{children\}/);
 assert.match(effect, /aria-hidden="true"/);
 assert.match(effect, /initial=\{false\}/);
 assert.doesNotMatch(effect, /opacity:\s*0|y:\s*["']110%/);
 for (const file of ['idea-mini.png', 'engineering-mini.png']) assert.ok(existsSync(new URL(`../public/images/${file}`, import.meta.url)));
 assert.match(footer, /idea-mini.png/);
 assert.match(footer, /engineering-mini.png/);
});
