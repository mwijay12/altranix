import test from 'node:test';
import assert from 'node:assert/strict';
import {agreementTemplate,documentCopy,quotationTerms,invoiceTerms,switchDocumentLanguage} from '../src/lib/document-language.ts';

test('stock labels and editable default text switch languages together',()=>{
 const draft={kind:'quotation',terms:quotationTerms.en,agreement:agreementTemplate.en,items:[{id:'1',description:'Design and development services'}]};
 const sw=switchDocumentLanguage(draft,'sw');
 assert.equal(sw.language,'sw');assert.equal(sw.terms,quotationTerms.sw);assert.equal(sw.agreement,agreementTemplate.sw);
 assert.equal(sw.items[0].description,'Huduma za usanifu na utengenezaji');assert.equal(sw.items[0].id,'1');
 assert.equal(documentCopy.sw.invoice,'Ankara');
 assert.equal(switchDocumentLanguage({...draft,kind:'invoice',terms:invoiceTerms.en},'sw').terms,invoiceTerms.sw);
});
test('changing language never overwrites user-authored scope, descriptions or terms',()=>{
 const draft={kind:'invoice',terms:'Custom terms',agreement:'Custom scope',items:[{id:'1',description:'Custom project'}]};
 const next=switchDocumentLanguage(draft,'sw');
 assert.equal(next.terms,draft.terms);assert.equal(next.agreement,draft.agreement);assert.equal(next.items[0].description,draft.items[0].description);
});

test('new agreement drafts prompt review of hosting, support and payment evidence without promising them',()=>{
 assert.match(agreementTemplate.en,/MAINTENANCE AND SUPPORT/);
 assert.match(agreementTemplate.en,/Manual entries are not proof of payment/);
 assert.match(agreementTemplate.en,/not guaranteed/);
 assert.match(agreementTemplate.sw,/MATENGENEZO NA MSAADA/);
 assert.match(agreementTemplate.sw,/si uthibitisho wa malipo/);
 assert.match(agreementTemplate.sw,/havihakikishwi/);
});
