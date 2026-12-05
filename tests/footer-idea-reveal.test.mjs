import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('footer preserves its headline while revealing it accessibly', () => {
 const footer = read('src/components/ui/wild-hunt-footer.tsx');
 const effect = read('src/components/ui/vertical-cut-reveal.tsx');
 assert.match(footer, /word: "ideas"[\s\S]*?>Good ideas deserve<\/VerticalCutReveal>/);
 assert.match(footer, /great engineering\./);
 assert.match(footer, /whileHover=\{reduced \? undefined/);
 assert.match(effect, /useReducedMotion/);
 assert.match(effect, /className="sr-only">\{children\}/);
 assert.match(effect, /aria-hidden="true"/);
 assert.match(effect, /initial=\{false\}/);
 assert.doesNotMatch(effect, /opacity:\s*0|y:\s*["']110%/);
 for (const file of ['idea-mini.png', 'engineering-mini.png']) assert.ok(existsSync(new URL(`../public/images/${file}`, import.meta.url)));
 assert.match(footer, /idea-mini.png/);
 assert.match(footer, /engineering-mini.png/);
});

test('stickers are anchored to their related words and behind the lettering', () => {
 const footer = read('src/components/ui/wild-hunt-footer.tsx');
 const effect = read('src/components/ui/vertical-cut-reveal.tsx');
 const css = read('src/components/ui/wild-hunt-footer.module.css');
 assert.match(footer, /word: "ideas"/);
 assert.match(footer, /word: "engineering\."/);
 assert.match(effect, /decoration\?\.word === word/);
 assert.match(effect, /zIndex: 1/);
 assert.match(css, /\.ideaSticker\{position:absolute;z-index:0/);
 assert.doesNotMatch(footer, /stickerPair|ideaRow/);
});
