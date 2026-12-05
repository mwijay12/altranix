import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('brand pattern uses the real logo and keeps grain local', () => {
  const svg = readFileSync('public/images/textures/altraware-logo-pattern.svg', 'utf8');
  const logo = readFileSync('public/altraware-logo.png').toString('base64');
  const css = readFileSync('src/components/AppSection.module.css', 'utf8');
  assert.equal((svg.match(/<use href="#logo"/g) || []).length, 2);
  assert.ok(svg.includes(logo));
  assert.match(css, /\.closingBand\{background-image:url\('\/images\/textures\/altraware-logo-pattern\.svg'\),url\('\/images\/textures\/sand-grain\.svg'\)/);
  assert.match(readFileSync('src/components/TechStickers.module.css', 'utf8'), /@supports not \(animation-timeline:view\(\)\)/);
});
