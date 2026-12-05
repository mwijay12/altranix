import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
test('reported accessibility issues and LCP heading regression are addressed', () => {
 const dia = read('src/components/ui/dia-text.tsx');
 const footer = read('src/components/ui/wild-hunt-footer.tsx');
 const vertical = read('src/components/ui/vertical-cut-reveal.tsx');
 const impact = read('src/app/impact/page.tsx');
 assert.match(dia, /<span className=\{styles\.base\}>\{text\}<\/span>/);
 assert.doesNotMatch(dia, /aria-label=\{text\}/);
 assert.match(vertical, /className="sr-only">\{children\}/);
 assert.equal((footer.match(/className=\{styles\.ideaSticker\} tabIndex=\{-1\}/g) ?? []).length, 2);
 assert.match(impact, /aria-label=\{`Visit site: \$\{project\.title\}`\}/);
 const channel = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
 const lum = .2126 * channel(0xc6) + .7152 * channel(0x35) + .0722 * channel(0x1a);
 assert.ok(1.05 / (lum + .05) >= 4.5);
 assert.match(read('src/components/ui/wild-hunt-footer.module.css'), /background:#c6351a;color:#fff/);
});
