import test from 'node:test';
import assert from 'node:assert/strict';

const fresh = () => import(`../src/lib/home-visit.ts?test=${Math.random()}`);
function storage(initial={}) {
 const map=new Map(Object.entries(initial));
 return {getItem:key=>map.get(key) ?? null,setItem:(key,value)=>map.set(key,value), map};
}
test('first home visit is welcome; reload and later navigation in the tab start at the hero',async()=>{
 const a=await fresh(), tab=storage();
 assert.equal(a.isReturningHome(tab),false);
 assert.equal(tab.map.get(a.HOME_VISIT_KEY),'1');
 assert.equal(a.isReturningHome(tab),true);
 const reloaded=await fresh();
 assert.equal(reloaded.isReturningHome(tab),true);
 const newTab=await fresh();
 assert.equal(newTab.isReturningHome(storage()),false);
});
test('blocked storage does not break the page and return navigation works in memory',async()=>{
 const a=await fresh(), blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(a.isReturningHome(blocked),false);
 assert.equal(a.isReturningHome(blocked),true);
});
test('returning desktop begins at the orange hero and retains the remaining scroll journey',async()=>{
 const {journeyProgress}=await fresh();
 assert.equal(journeyProgress(0,false),0);
 assert.equal(journeyProgress(0,true),0.52);
 assert.equal(journeyProgress(1,true),1);
 assert.ok(journeyProgress(.5,true)>0.52 && journeyProgress(.5,true)<1);
 assert.equal(journeyProgress(-5,true),.52);
 assert.equal(journeyProgress(5,true),1);
});
