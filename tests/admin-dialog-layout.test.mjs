import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import postcss from 'postcss';

const read = path => readFileSync(new URL(`../${path}`, import.meta.url),'utf8');
test('shared admin dialogs are centered in the viewport and scroll on short screens',()=>{
  const css=postcss.parse(read('src/components/ui/admin.module.css'));
  const base=[]; const responsive=[];
  css.walkRules('.dialog',rule=>{
    const values=Object.fromEntries(rule.nodes.filter(node=>node.type==='decl').map(node=>[node.prop,node.value]));
    (rule.parent.type==='root'?base:responsive).push(values);
  });
  assert.equal(base.length,1);
  assert.equal(base[0].position,'fixed');
  assert.equal(base[0].inset,'0');
  assert.equal(base[0].margin,'auto');
  assert.match(base[0]['max-height'],/90d?vh/);
  assert.equal(base[0].overflow,'auto');
  assert.ok(responsive.some(rule=>rule['max-height']?.includes('100dvh') && rule.width?.includes('100%')));
  for(const file of ['src/components/ui/admin-tasks.tsx','src/components/ui/admin-forms.tsx']) assert.match(read(file),/<Dialog\b/);
  assert.match(read('src/components/ui/admin-dialog.tsx'),/showModal\(\)/);
});
