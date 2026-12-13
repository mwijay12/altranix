import test from 'node:test';
import assert from 'node:assert/strict';
import React, {act} from 'react';
import {create} from 'react-test-renderer';
import {useCloudWorkspace, RECOVERY_WORKSPACE, LEGACY_WORKSPACE} from '../src/components/ui/use-cloud-workspace.ts';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const initial = {studio:'Studio',theme:'light',clients:[],projects:[],quotes:[],tasks:[]};
const response = (status, value) => ({ok:status >= 200 && status < 300,status,json:async()=>value});
function setup() {
  const storage = new Map(), timers = new Map(), pending = []; let timerId=0, state;
  globalThis.localStorage = {get length(){return storage.size;},key(i){return [...storage.keys()][i] ?? null;},getItem(k){return storage.get(k) ?? null;},setItem(k,v){storage.set(k,v);},removeItem(k){storage.delete(k);}};
  globalThis.window = {setTimeout(fn){timers.set(++timerId,fn);return timerId;},clearTimeout(id){timers.delete(id);},confirm:()=>true};
  globalThis.fetch = async (_url,options) => {
    if (!options?.method) return response(200,{revision:0,workspace:initial});
    return new Promise(resolve=>pending.push({data:JSON.parse(options.body),resolve}));
  };
  const Component=()=>{state=useCloudWorkspace();return null;};
  return {storage,timers,pending,get state(){return state;},Component,
    runTimers(){const callbacks=[...timers.values()];timers.clear();callbacks.forEach(f=>f());}};
}

test('queued edits are serialized; a response cannot erase edits made just before it resolves', async () => {
  const t=setup(); let root;
  await act(async()=>{root=create(React.createElement(t.Component));});
  assert.equal(t.state.syncStatus,'saved');
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'First'}));});
  await act(async()=>{t.runTimers();});
  assert.equal(t.pending.length,1);
  assert.equal(t.pending[0].data.workspace.studio,'First');
  await act(async()=>{
    t.state.setWorkspace(w=>({...w,studio:'Second'}));
    t.pending[0].resolve(response(200,{ok:true,revision:1}));
  });
  assert.notEqual(t.state.syncStatus,'saved');
  assert.ok([...t.storage.values()].some(v=>v.includes('Second')));
  await act(async()=>{t.runTimers();});
  assert.equal(t.pending.length,2);
  assert.equal(t.pending[1].data.revision,1);
  assert.equal(t.pending[1].data.workspace.studio,'Second');
  await act(async()=>{t.pending[1].resolve(response(200,{ok:true,revision:2}));});
  assert.equal(t.state.syncStatus,'saved');
  await act(async()=>root.unmount());
});

test('legacy and other-tab recovery data are preserved; failed writes can retry same mutation', async () => {
  const t=setup();let root;
  const old={...initial,studio:'Old'}, other={...initial,studio:'Other tab'};
  t.storage.set(LEGACY_WORKSPACE,JSON.stringify(old));
  t.storage.set(`${RECOVERY_WORKSPACE}:other`,JSON.stringify(other));
  await act(async()=>{root=create(React.createElement(t.Component));});
  assert.equal(t.state.legacy.studio,'Old');assert.equal(t.state.recoveries[0].workspace.studio,'Other tab');
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'Mine'}));});
  assert.equal(t.storage.get(`${RECOVERY_WORKSPACE}:other`),JSON.stringify(other));
  await act(async()=>t.runTimers());
  await act(async()=>t.pending[0].resolve(response(503,{error:'offline'})));
  assert.equal(t.state.syncStatus,'error');
  await act(async()=>{t.state.retrySave();});
  await act(async()=>t.runTimers());
  assert.equal(t.pending[1].data.mutationId,t.pending[0].data.mutationId);
  await act(async()=>t.pending[1].resolve(response(200,{ok:true,revision:1})));
  assert.equal(t.state.syncStatus,'saved');
  assert.equal(t.storage.get(`${RECOVERY_WORKSPACE}:other`),JSON.stringify(other));
  assert.equal(t.storage.get(LEGACY_WORKSPACE),JSON.stringify(old));
  await act(async()=>root.unmount());
});

test('conflicts stop writes and preserve recovery until an explicit reload', async () => {
  const t=setup();let root;
  await act(async()=>{root=create(React.createElement(t.Component));});
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'Mine'}));});
  await act(async()=>t.runTimers());
  await act(async()=>t.pending[0].resolve(response(409,{error:'conflict'})));
  assert.equal(t.state.syncStatus,'conflict');
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'Still mine'}));t.state.retrySave();});
  await act(async()=>t.runTimers());
  assert.equal(t.pending.length,1);
  assert.ok([...t.storage.values()].some(v=>v.includes('Still mine')));
  await act(async()=>root.unmount());
});

test('reverting a local edit before autosave restores the saved state', async () => {
  const t=setup();let root;
  await act(async()=>{root=create(React.createElement(t.Component));});
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'Temporary'}));});
  assert.equal(t.state.syncStatus,'unsaved');
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'Studio'}));});
  assert.equal(t.state.syncStatus,'saved');
  assert.equal([...t.storage.keys()].filter(k=>k.startsWith(RECOVERY_WORKSPACE)).length,0);
  await act(async()=>t.runTimers());assert.equal(t.pending.length,0);
  await act(async()=>root.unmount());
});

test('a definitive validation rejection permits saving a corrected workspace', async () => {
  const t=setup();let root;
  await act(async()=>{root=create(React.createElement(t.Component));});
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'Bad'}));});
  await act(async()=>t.runTimers());
  await act(async()=>t.pending[0].resolve(response(400,{error:'Invalid workspace'})));
  assert.equal(t.state.syncStatus,'error');
  await act(async()=>{t.state.setWorkspace(w=>({...w,studio:'Corrected'}));});
  await act(async()=>t.runTimers());
  assert.equal(t.pending.length,2);assert.equal(t.pending[1].data.workspace.studio,'Corrected');
  assert.notEqual(t.pending[1].data.mutationId,t.pending[0].data.mutationId);
  await act(async()=>t.pending[1].resolve(response(200,{ok:true,revision:1})));
  assert.equal(t.state.syncStatus,'saved');await act(async()=>root.unmount());
});
