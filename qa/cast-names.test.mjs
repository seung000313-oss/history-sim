import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
globalThis.location={search:''};
globalThis.requestAnimationFrame=()=>0;
const interval=globalThis.setInterval;globalThis.setInterval=(...args)=>interval(...args).unref();
// The screen functions have a small header side effect; no live save or network is needed.
const header={}, left={}, heading={};
header.querySelector=(s)=>s==='.tl'?left:null;
globalThis.document={querySelector:s=>s==='#top'?header:s==='#ttl'?heading:null};
const {setCast}=await import('../app/art.js');
const {people, person, closet}=await import('../app/book.js');
const {tales,mine}=await import('../app/tale.js');
const {housing}=await import('../app/housing.js');
const {empty}=await import('../core/save.js');
const data=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const names={red:'서아',blue:'윤슬',yellow:'나희',first:'하린',lift:'예나',fire:'수연',fall:'지유',lock:'은별',noise:'설아',mach:'나리',teach:'소희',exit:'아라',gas:'유림',chem:'다혜',mask:'채은',heat:'온유',elec:'지수',risk:'연우'};
const old=['베라','아일라','츠바키','하루카','로제타','카렌','미나토','에델','유키네','릿카','세리나','사야','스이렌','모모세','린네','나츠미','시즈나','미도리'];
const cast=data('cast'), story=data('story'), skins=data('skins');
const B={...data('balance'),stages:data('stages'),foes:data('boss'),story,raid:data('raid'),past:{byId:new Map()}};
const D={B,cast};
setCast(cast,skins);
const S={...empty(B),star:{open:true,...Object.fromEntries(B.stages.flatMap(x=>x.subs).map(x=>[x.id,3]))},bond:Object.fromEntries(Object.keys(names).map(k=>[k,340]))};
test('all 18 Korean names preserve character and skill identities; no old names in cast or story',()=>{
 assert.deepEqual(Object.fromEntries(Object.entries(cast).map(([id,c])=>[id,c.name])),names);
 assert.equal(new Set(Object.values(names)).size,18);
 assert.deepEqual(Object.keys(cast).sort(),Object.keys(B.skill).sort());
 for(const n of old) assert.ok(!JSON.stringify([cast,story]).includes(n),n);
});
test('all 18 new names are rendered in roster, profiles, wardrobe, housing and episode list without changing IDs',()=>{
 const screens=[people(D,S),closet(D,S,'red'),housing(D,S),tales(D,S,'char')];
 for(const [id,name] of Object.entries(names)){
  for(const screen of screens)assert.ok(screen.includes(name),id+' '+name);
  const p=person(D,S,id);
  assert.ok(p.includes('data-poke="'+id+'"'),id);
  assert.ok(heading.innerHTML.includes(name),id);
  for(let e=0;e<cast[id].ep.length;e++){
   const x=mine(D,'ep:'+id+':'+e);
   assert.equal(x.who,id);
   assert.ok(x.tag.startsWith(name+' '),id);
  }
 }
});
