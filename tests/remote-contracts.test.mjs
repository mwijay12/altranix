import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {canonicalContract, contractTotal, isContractSnapshot, SIGNATURE_CONSENT} from '../src/lib/contracts/model.ts';
import {createContract, listContracts, signContract, contractHash, ContractConflict} from '../src/lib/server/contracts-store.ts';

const doc = {number:'ALT-01',kind:'quotation',date:'2026-12-06',dueDate:'',project:'Website',clientName:'Client Name',clientOrganisation:'Example Foundation',clientEmail:'client@example.com',items:[{description:'Landing page',quantity:1,unitPrice:300000}],discount:50000,taxRate:0,terms:'Deposit due on agreement.',agreement:'One page, custom scope.',payments:[],offer:{originalPrice:300000,label:'Holiday offer',expires:'2026-12-31'}};
function mockDb(){const docs=new Map();let next=0;
 const snapshot=(id)=>({exists:docs.has(id),data:()=>docs.get(id),id});
 const ref=(id)=>({id,create:async(data)=>{if(docs.has(id))throw Error('exists');docs.set(id,data);}});
 const collection={doc(id){return ref(id??String(++next).padStart(20,'0'));},where(field,op,value){assert.equal(op,'==');return{limit:()=>({get:async()=>({docs:[...docs].filter(([,d])=>d[field]===value).map(([id])=>snapshot(id))})})};},limit:()=>({get:async()=>({docs:[...docs.keys()].map(id=>snapshot(id))})})};
 return {collection:()=>collection,runTransaction:async(fn)=>fn({get:async(r)=>snapshot(r.id),update(r,patch){docs.set(r.id,{...docs.get(r.id),...patch});}}),raw:docs};}
const mark={name:'Signer',png:'data:image/png;base64,example',method:'draw'};
test('contract validation requires full agreement and truthful relative offer value',()=>{
 assert.equal(isContractSnapshot(doc),true);assert.equal(contractTotal(doc),250000);
 assert.equal(isContractSnapshot({...doc,agreement:''}),false);
 assert.equal(isContractSnapshot({...doc,offer:{...doc.offer,originalPrice:200000}}),false);
 assert.equal(isContractSnapshot({...doc,clientEmail:'OTHER@EXAMPLE.COM'}),false);
 assert.equal(isContractSnapshot({...doc,items:[]}),false);
 const normalized=canonicalContract({...doc,secret:'unseen',items:[{...doc.items[0],secret:'unseen'}]});
 assert.equal('secret' in normalized,false);assert.equal('secret' in normalized.items[0],false);
});
test('encrypted records are email isolated, bind signatures to version, and reject repeat signing',async()=>{
 const db=mockDb(),key=randomBytes(32),record=await createContract(db,key,doc);
 const raw=JSON.stringify([...db.raw.values()]);assert.ok(!raw.includes('client@example.com'));assert.ok(!raw.includes('Example Foundation'));
 assert.equal((await listContracts(db,key,'client@example.com')).length,1);
 assert.equal((await listContracts(db,key,'other@example.com')).length,0);
 await assert.rejects(signContract(db,key,record.id,'client','other@example.com',{...mark,documentHash:record.documentHash}),/not found/);
 await assert.rejects(signContract(db,key,record.id,'client','client@example.com',{...mark,documentHash:'0'.repeat(64)}),ContractConflict);
 let signed=await signContract(db,key,record.id,'client','client@example.com',{...mark,documentHash:record.documentHash});
 assert.equal(signed.clientSignature.identity,'client@example.com');assert.equal(signed.clientSignature.consent,SIGNATURE_CONSENT);assert.equal(signed.clientSignature.documentHash,contractHash(doc));
 await assert.rejects(signContract(db,key,record.id,'client','client@example.com',{...mark,documentHash:record.documentHash}),ContractConflict);
 signed=await signContract(db,key,record.id,'admin','Authenticated admin session',{...mark,documentHash:record.documentHash});
 assert.ok(signed.adminSignature);assert.ok(signed.clientSignature);assert.deepEqual(signed.snapshot,doc);
 await assert.rejects(listContracts(db,randomBytes(32)));
});

test('the workspace accepts legacy documents and validates newly added branding fields', async()=>{
 const {isWorkspace}=await import('../src/components/ui/admin-data.ts');
 const quote={id:'q1',number:'ALT-1',clientId:'c1',project:'Website',description:'Work',amount:300000,date:'2026-12-06',terms:'terms'};
 const workspace={studio:'Altraware',theme:'light',clients:[],projects:[],quotes:[quote]};
 assert.equal(isWorkspace(workspace),true);
 assert.equal(isWorkspace({...workspace,quotes:[{...quote,clientLogo:'javascript:alert(1)'}]}),false);
 assert.equal(isWorkspace({...workspace,quotes:[{...quote,agreement:'Project scope',offer:{originalPrice:300000,label:'Holiday',expires:'2026-12-31'}}]}),true);
});

test('language is bound into new contract snapshots while old snapshots remain unchanged', async()=>{
 const {SIGNATURE_CONSENT_SW}=await import('../src/lib/contracts/model.ts');
 const old=canonicalContract(doc); assert.equal('language' in old,false);
 const sw=canonicalContract({...doc,language:'sw'}); assert.equal(sw.language,'sw');
 assert.equal(isContractSnapshot(sw),true);assert.equal(isContractSnapshot({...doc,language:'fr'}),false);
 assert.notEqual(contractHash(sw),contractHash(old));
 const db=mockDb(),key=randomBytes(32),record=await createContract(db,key,sw);
 const signed=await signContract(db,key,record.id,'client','client@example.com',{...mark,documentHash:record.documentHash});
 assert.equal(signed.clientSignature.consent,SIGNATURE_CONSENT_SW);
 assert.equal((await listContracts(db,key,'client@example.com'))[0].snapshot.language,'sw');
});

test('client logo and selected language survive an encrypted publish and signature',async()=>{
 const logo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
 const snapshot=canonicalContract({...doc,clientLogo:logo,language:'sw'});
 assert.equal(isContractSnapshot(snapshot),true);
 const db=mockDb(),key=randomBytes(32),record=await createContract(db,key,snapshot);
 const signed=await signContract(db,key,record.id,'client','client@example.com',{...mark,documentHash:record.documentHash});
 assert.equal(signed.snapshot.clientLogo,logo);assert.equal(signed.snapshot.language,'sw');
 assert.equal((await listContracts(db,key,'client@example.com'))[0].snapshot.clientLogo,logo);
 assert.ok(!JSON.stringify([...db.raw.values()]).includes(logo));
});
