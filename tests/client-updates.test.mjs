import test from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {saveUpdate,listUpdates,saveNotificationToken,deleteNotificationToken,notifyClient,validPushToken,privateEmailIndex,NotificationDeviceLimit} from '../src/lib/server/client-updates.ts';
import {readFile} from 'node:fs/promises';

function fakeDb(){
  const all=new Map();let counter=0;
  const bucket=name=>{if(!all.has(name))all.set(name,new Map());return all.get(name);};
  function ref(name,id){return {id,async create(value){if(bucket(name).has(id))throw Error('exists');bucket(name).set(id,value);},async set(value){bucket(name).set(id,value);},async delete(){bucket(name).delete(id);}};}
  return {
    all,
    collection(name) {
      return {
        doc(id=`test-${++counter}`) { return ref(name,id); },
        where(field,op,value) {
          assert.equal(op,'==');
          return { limit(n) { return { _query:{name,field,value,n}, async get() {
            const entries=[...bucket(name)].filter(([,v])=>v[field]===value).slice(0,n);
            return {docs:entries.map(([id,data])=>({id,data:()=>data,ref:ref(name,id)}))};
          }}; }};
        },
      };
    },
    async runTransaction(fn) { return fn({
      async get(r) { if(r._query){const {name,field,value,n}=r._query;return {size:[...bucket(name).values()].filter(v=>v[field]===value).slice(0,n).length};} const data=[...all.values()].map(b=>b.get(r.id)).find(Boolean); return {exists:!!data,data:()=>data}; },
      set(r,value) { return r.set(value); },
      delete(r) { return r.delete(); },
    }); },
  };
}

test('updates and device tokens are encrypted and isolated by verified email',async()=>{
 const db=fakeDb(),key=randomBytes(32),alice='alice@example.test',bob='bob@example.test';
 const update=await saveUpdate(db,key,{email:alice,subject:'Website progress',message:'Private update'});
 assert.equal((await listUpdates(db,key,alice))[0].id,update.id);assert.deepEqual(await listUpdates(db,key,bob),[]);
 assert.equal(privateEmailIndex(' ALICE@example.test ',key),privateEmailIndex(alice,key));
 const serialized=JSON.stringify([...db.all.values()].flatMap(m=>[...m.values()]));
 assert.doesNotMatch(serialized,/alice@example|Private update|Website progress/);
 const token='a'.repeat(160);assert.equal(validPushToken(token),true);assert.equal(validPushToken('not valid!'),false);
 await saveNotificationToken(db,key,alice,token);
 let sent=[];const messaging={async sendEachForMulticast(msg){sent.push(msg);return {successCount:msg.tokens.length,responses:msg.tokens.map(()=>({success:true}))};}};
 assert.deepEqual(await notifyClient(db,key,messaging,bob),{accepted:0,devices:0,available:true});
 assert.deepEqual(await notifyClient(db,key,messaging,alice),{accepted:1,devices:1,available:true});
 assert.deepEqual(sent[0].tokens,[token]);assert.doesNotMatch(JSON.stringify(sent[0].data),/alice@example|Private update|Website progress/);
 await deleteNotificationToken(db,key,bob,token);assert.equal((await notifyClient(db,key,messaging,alice)).devices,1);
 await deleteNotificationToken(db,key,alice,token);assert.equal((await notifyClient(db,key,messaging,alice)).devices,0);
});

test('portal flow requires verified identity and notifications are opt-in',async()=>{
 const read=path=>readFile(path,'utf8');
 const [footer,contact,portal,api,admin,sw,rules]=await Promise.all(['src/components/RevealFooter.tsx','src/app/contact/page.tsx','src/components/ui/client-updates.tsx','src/app/api/portal/updates/route.ts','src/app/api/admin/updates/route.ts','public/client-notifications-sw.js','firebase/firestore.rules'].map(read));
 assert.match(footer,/label: "Client portal", href: "\/portal"/);assert.doesNotMatch(footer,/Workspace preview/);
 assert.match(contact,/Open client portal/);assert.match(contact,/same verified email address/);
 assert.match(api,/clientIdentity\(request\)/);assert.match(admin,/isAdminAuthenticated\(\)/);
 assert.match(portal,/Notification\.requestPermission\(\)/);assert.match(portal,/onClick=\{\(\)=>void notifications\(true\)\}/);
 assert.match(sw,/sign in to view it/i);assert.match(rules,/client_notification_devices/);
});

test('device registration is bounded and a shared browser follows the latest opt-in',async()=>{
 const db=fakeDb(),key=randomBytes(32),alice='alice@example.test',bob='bob@example.test';
 const token=n=>`token-${String(n).padStart(50,'0')}`;
 for(let n=0;n<20;n++)await saveNotificationToken(db,key,alice,token(n));
 await assert.rejects(saveNotificationToken(db,key,alice,token(20)),NotificationDeviceLimit);
 await saveNotificationToken(db,key,alice,token(1));
 await saveNotificationToken(db,key,bob,token(1));
 const messaging={async sendEachForMulticast(msg){return {successCount:msg.tokens.length,responses:msg.tokens.map(()=>({success:true}))};}};
 assert.equal((await notifyClient(db,key,messaging,alice)).devices,19);
 assert.equal((await notifyClient(db,key,messaging,bob)).devices,1);
 await deleteNotificationToken(db,key,alice,token(1));
 assert.equal((await notifyClient(db,key,messaging,bob)).devices,1);
});
