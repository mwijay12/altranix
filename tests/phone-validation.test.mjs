import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeContactPhone} from '../src/lib/phone.ts';
import {readFile} from 'node:fs/promises';

test('Tanzania local and valid international numbers are normalized to E.164',()=>{
  for(const phone of ['0712 345 678','+255 712 345 678','255712345678','+255 (0) 712 345 678'])assert.equal(normalizeContactPhone(phone),'+255712345678');
  assert.equal(normalizeContactPhone('+1 (415) 555-2671'),'+14155552671');
  assert.equal(normalizeContactPhone('0044 20 7946 0958'),'+442079460958');
});
test('reject short, repeated, too long, invalid and non-phone content without truncation',()=>{
  for(const value of ['',null,undefined,'123456','071234567812345','0'.repeat(100),'+255000000000','call +255712345678','0712 345 678 ext 1','+25571234567899']) assert.equal(normalizeContactPhone(value),null,String(value));
});
test('the API and form both validate the same phone input',async()=>{
  const [form,route]=await Promise.all(['src/app/contact/page.tsx','src/app/api/contact/route.ts'].map(p=>readFile(p,'utf8')));
  assert.match(form,/normalizeContactPhone\(phone\)/);assert.match(route,/normalizeContactPhone\(body.phone\)/);assert.doesNotMatch(route,/clamp\(body.phone/);
});
