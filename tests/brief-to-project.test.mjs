import test from 'node:test';
import assert from 'node:assert/strict';
import {convertBriefToLead,briefProjectId} from '../src/components/ui/brief-to-project.ts';
const ws={studio:'Studio',theme:'light',clients:[],projects:[],quotes:[],tasks:[]};
const brief={id:'brief-123',name:'Test Client',email:'Test@Example.test',phone:'+255712345678',company:'Test Co',projectType:'Business Website',budget:'TSh 350K – 550K',timeline:'Flexible',notes:'Hello',createdAt:'2026-12-13T12:00:00Z'};
test('a deliberate conversion adds a lead and preserves the original brief',()=>{
 const original=structuredClone(brief);const result=convertBriefToLead(ws,brief);
 assert.deepEqual(brief,original);assert.equal(ws.projects.length,0);
 assert.equal(result.projects[0].id,briefProjectId(brief.id));assert.equal(result.projects[0].status,'Lead');assert.equal(result.projects[0].value,0);
 assert.match(result.projects[0].notes,/350K/);assert.match(result.projects[0].notes,/Hello/);
 assert.equal(result.clients[0].email,'test@example.test');assert.equal(result.projects[0].clientId,result.clients[0].id);
 assert.strictEqual(convertBriefToLead(result,brief),result);
});
test('existing client email is reused, but another brief is a separate lead',()=>{
 const one=convertBriefToLead(ws,brief);const two=convertBriefToLead(one,{...brief,id:'brief-456'});
 assert.equal(two.clients.length,1);assert.equal(two.projects.length,2);assert.equal(two.projects[0].clientId,one.clients[0].id);
});

test('reconversion after a client email edit never duplicates a client ID',()=>{
 const one=convertBriefToLead(ws,brief);
 const retained={...one,projects:[],clients:one.clients.map(client=>({...client,email:'changed@example.test'}))};
 const result=convertBriefToLead(retained,brief);
 assert.equal(result.clients.length,2);
 assert.equal(new Set(result.clients.map(client=>client.id)).size,2);
 assert.equal(result.clients.find(client=>client.email==='changed@example.test').id,one.clients[0].id);
 assert.equal(result.projects[0].clientId,result.clients.find(client=>client.email==='test@example.test').id);
});
