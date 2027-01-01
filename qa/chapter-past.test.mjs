import test from 'node:test';
import assert from 'node:assert/strict';
import {shelf,chapterKeys,chapterGather,none,solve,clean,lineOf,mark,chapterProgress,setChapterProgress,flip,note,worth} from '../core/past.js';
import {index} from '../core/games.js';
import {existsSync} from 'node:fs';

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
test('글이 없는 문항과 함께 읽는 자료는 잠긴 그림 파일이 있다',()=>{
 const files=[];for(const r of [77,78,79,80,81])for(let n=1;n<=50;n++)files.push(`${r}/${n}`);
 for(const [r,n] of [[47,47],[50,46],[57,35],[61,29],[62,49],[63,47],[66,30],[67,47],[69,47],[72,47]])files.push(`${r}/${n}`,`${r}/p${n}`);
 files.push('71/14');assert.equal(files.length,271);
 for(const f of files)assert(existsSync(new URL(`../assets/paper/${f}.enc`,import.meta.url)),f);
});
