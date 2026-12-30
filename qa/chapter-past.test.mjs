import test from 'node:test';
import assert from 'node:assert/strict';
import {shelf,chapterKeys,chapterGather,none,solve,clean,lineOf,mark,chapterProgress,setChapterProgress,flip,note,worth} from '../core/past.js';
import {index} from '../core/games.js';
import {PDF_INDEX} from '../core/past-pdf-index.js';

const raw={exams:[{id:'older',round:72,date:'2024-10-20',label:'심화',url:'https://example.invalid/paper1',q:[[1,2,'test1',['1','2','3','4','5']],[2,2,'test2',['1','2','3','4','5']]]},{id:'newer',round:77,date:'2026-02-20',label:'심화',url:'https://example.invalid/paper2',q:[[3,2,'test3',['1','2','3','4','5']]]}],pair:{a:[['older',2],['newer',1],['older',2],['newer',99]],b:[['older',2]],c:[['older',1]]}};
const bankRaw={items:[{id:'a',z:'3-4'},{id:'b',z:'3-4'},{id:'c',z:'3-5'}],groups:{}};
test('chapter uses only actual concept links, all matches deduplicated and ordered by round',()=>{
 const sh=shelf(raw),b=index(bankRaw,sh);
 assert.deepEqual(chapterKeys(sh,b,['3-4']),['newer-1','older-2']);
 assert.deepEqual(chapterKeys(sh,b,['3-5']),['older-1']);
 assert.deepEqual(chapterKeys(sh,b,['3-6']),[]);
 assert.deepEqual(chapterGather(sh,b,['3-4']).map(({r,n})=>[r.id,n]),[['newer',[1]],['older',[2]]]);
});
test('chapter answers, bookmarks, notes and positions are independent from archive and other chapters',()=>{
 const sh=shelf(raw);let p=solve(none(),'older',2,1);
 p=setChapterProgress(p,'3-4',note(flip(solve({...chapterProgress(p,'3-4'),at:['older',2]},'older',2,2),'older-2'),'older-2','챕터 메모'));
 p=setChapterProgress(p,'3-5',solve(chapterProgress(p,'3-5'),'older',2,3));
 const q=clean(sh,JSON.parse(JSON.stringify(p)),['3-4','3-5']);const ch=chapterProgress(q,'3-4');
 assert.equal(lineOf(q,'older')[1],'1');assert.equal(lineOf(ch,'older')[1],'2');assert.equal(lineOf(chapterProgress(q,'3-5'),'older')[1],'3');
 assert.equal(q.at,null);assert.deepEqual(ch.at,['older',2]);assert.deepEqual(q.star,[]);assert.deepEqual(q.memo,{});assert.deepEqual(ch.star,['older-2']);assert.equal(ch.memo['older-2'],'챕터 메모');
 assert.equal(mark(sh.byId.get('older').q.get(2),2),true);assert.ok(worth(setChapterProgress(none(),'3-4',ch))>0);
});
test('legacy saves retain archive answers but start chapter practice clean',()=>{
 const sh=shelf(raw),p=clean(sh,solve(none(),'older',2,2));
 assert.equal(lineOf(p,'older')[1],'2');assert.equal(lineOf(chapterProgress(p,'3-4'),'older')[1],'0');
 assert.equal(clean(sh,setChapterProgress(p,'9-9',solve(none(),'older',2,2)),['3-4']).chapters,undefined);
});
test('PDF-only index covers all 271 known original question references, no source content',()=>{
 const count=Object.values(PDF_INDEX).reduce((n,r)=>n+Object.keys(r.questions).length,0);assert.equal(count,271);
 assert.equal(Object.keys(PDF_INDEX).length,16);
 for(const [round,e] of Object.entries(PDF_INDEX)){
  assert.match(e.url,/^https:\/\//);
  for(const [n,v] of Object.entries(e.questions)){
   assert.ok(+n>=1&&+n<=50);assert.equal(v.length,5);
   assert.ok(v[0]>=0&&v[0]<=40);assert.ok(v.slice(1).every(x=>x===null||Number.isFinite(x)));
   assert.ok(v[0]>0&&v[1]>0&&v[2]>0&&v[3]>0&&v[4]>0);
  }
 }
});
test('verified old shared-stem references include explicit original source column',()=>{
 for(const round of [47,50,57,61,62,63,66,67,69,72]){
  const e=PDF_INDEX[round];assert.equal(Object.keys(e.shared).length,2);
  for(const [n,p] of Object.entries(e.shared))assert.equal(e.questions[n][0],p[0]);
 }
});
