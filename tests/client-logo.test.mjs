import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareClientLogo} from '../src/lib/client-logo.ts';

const png='data:image/png;base64,iVBORw0KGgo';
test('detailed PNG is resized until it fits and the bitmap is released',async()=>{
 const oldBitmap=globalThis.createImageBitmap, oldDocument=globalThis.document;
 let closed=0,draws=0;const canvas={width:0,height:0,getContext(){return{clearRect(){},drawImage(){draws++}}},toDataURL(){return png+'A'.repeat(draws<3?50000:100)}};
 globalThis.createImageBitmap=async()=>({width:480,height:300,close(){closed++}});
 globalThis.document={createElement:()=>canvas};
 try{const result=await prepareClientLogo({type:'image/png',size:1000});assert.equal(result,png+'A'.repeat(100));assert.equal(draws,3);assert.equal(closed,1);assert.ok(canvas.width<480);}finally{globalThis.createImageBitmap=oldBitmap;globalThis.document=oldDocument;}
});
test('fallback uses an image element and revokes the object URL when bitmap decode fails',async()=>{
 const oldBitmap=globalThis.createImageBitmap,oldDocument=globalThis.document,oldImage=globalThis.Image,make=URL.createObjectURL,revoke=URL.revokeObjectURL;
 let revoked=false;globalThis.createImageBitmap=async()=>{throw Error('unsupported')};
 globalThis.Image=class {width=40;height=40;set src(v){queueMicrotask(()=>this.onload())}};
 URL.createObjectURL=()=> 'blob:local';URL.revokeObjectURL=()=>{revoked=true};
 globalThis.document={createElement:()=>({getContext:()=>({clearRect(){},drawImage(){}}),toDataURL:()=>png+'AAAA'})};
 try{assert.equal(await prepareClientLogo({type:'image/webp',size:100}),png+'AAAA');assert.equal(revoked,true);}finally{globalThis.createImageBitmap=oldBitmap;globalThis.document=oldDocument;globalThis.Image=oldImage;URL.createObjectURL=make;URL.revokeObjectURL=revoke;}
});
test('unsupported, empty or oversized logos are rejected',async()=>{
 for(const file of [{type:'image/svg+xml',size:100},{type:'image/png',size:0},{type:'image/jpeg',size:9*1024*1024}])await assert.rejects(prepareClientLogo(file),/PNG, JPG or WebP/);
});
