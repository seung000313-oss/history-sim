import test from 'node:test';
import assert from 'node:assert/strict';
import {index,makeRound,makeStoredRound,newRoundSeed,grade,norm, fits} from '../core/games.js';
import {rng} from '../core/rng.js';
const groups={
 '고구려왕':['왕','king'],'백제왕':['왕','king'],'고려왕':['왕','king'],'조선왕':['왕','king'],
 '고대사건':['사건','war'],'고려사건':['사건','war'],'조선사건':['사건','war'],'개항사건':['사건','war'],
 '유물':['유물','art'],'인물':['인물','folk'],'지역':['지역','land']
};
const item=(id,n,g,z,y,c,map)=>({id,n,g,z,y,t:'',c,...(map?{map}:{}),not:[]});
const q=item('g1','묘청의 천도 운동','고려사건','2-2',1135,[
 '금과의 관계를 둘러싸고 갈등하였다.', '천도 요구가 받아들여지지 않았다.', '김부식이 반란군을 진압하였다.', '독자적 칭제건원 주장이 나왔다.'
],[39.03,125.75,'평양(서경)']);
const nodes=[
 q,
 item('g2','만적의 봉기','고려사건','2-2',1198,['신분 해방을 주장하였다.','노비가 주도하였다.']),
 item('g3','망이·망소이의 난','고려사건','2-2',1176,['특수 행정 구역에 거주하던 주민이 일어났다.']),
 item('g4','홍경래의 난','조선사건','3-4',1811,['지역 차별에 반발하여 봉기하였다.']),
 item('g5','동학 농민 운동','개항사건','4-3',1894,['농민군이 집강소를 설치하였다.']),
 item('g6','충주 석탑','유물','2-2',1165,['석재를 사용하였다.']),
 item('g7','김부식','인물','2-2',1145,['삼국사기를 편찬하였다.']),
 item('g8','이자겸의 난','고려사건','2-2',1126,['권력자가 왕실과 혼인 관계를 맺었다.']),
 item('g9','최충헌의 정변','고려사건','2-2',1196,['무신 집권자가 정권을 장악하였다.']),
 item('g10','김보당의 난','고려사건','2-2',1173,['무신 정권에 반대하여 봉기하였다.']),
 item('m1','공주','지역','1-4',475,['공주에서 왕릉이 발굴되었다.','웅진(공 주)으로 천도하였다.','중국 남조 영향을 받은 벽돌 무덤이 남아 있다.'],[36.46,127.12,'공주(웅진)']),
 item('m2','부여','지역','1-4',538,['도읍을 옮겼다.'],[36.28,126.91,'부여']),
 item('m3','경주','지역','1-5',560,['고분군이 남아 있다.'],[35.84,129.22,'경주']),
 item('m4','서울','지역','3-1',1394,['왕궁이 남아 있다.'],[37.57,126.98,'서울']),
 item('m5','강화','지역','2-3',1232,['항전을 이어 갔다.'],[37.75,126.47,'강화']),
 item('m6','제주','지역','2-3',1273,['항쟁이 이어졌다.'],[33.50,126.53,'제주']),
 item('m7','개성','지역','2-1',918,['왕조의 첫 도읍이다.'],[38.0,126.55,'개성']),
 item('m8','함흥','지역','3-1',1392,['왕실과 연관이 있다.'],[39.92,127.53,'함흥']),
 item('m9','흑산도','지역','3-5',1801,['유배지에서 어류를 조사하였다.'],[34.68,125.43,'흑산도'])
];
const raw={groups,items:nodes};
const p={id:'75',q:new Map([[9,{a:[2],all:false,c:['만적의 봉기','망이·망소이의 난','이자겸의 난','다른 사실']} ]])};
const bank=index(raw,{pair:{g1:[['75',9]]},byId:new Map([['75',p]])});
const verify=(x,game)=>{
 assert.ok(x);assert.equal(x.game,game);
 const opts=x.opts??x.items;
 assert.equal(opts.length,new Set(opts.map(o=>norm(o.t))).size);
};
test('지도: 정답 이름과 역사 지명 변형, 띄어쓰기까지 발문과 단서에서 제거',()=>{
 for(let seed=0;seed<100;seed++){
  const x=makeRound(bank,'map','m1',seed,1);verify(x,'map');assert.equal(x.opts.length,5);
  const t=norm([x.ask,...x.lines].join(' '));
  assert.ok(!t.includes('공주')&&!t.includes('웅진'));
  assert.equal(grade(x,x.opts.findIndex(v=>v.ok)),1);
 }
});
test('지도: 모든 단서가 정답명 그대로여서 유효 단서가 없는 경우는 새로 내지 않음',()=>{
 const bad={...nodes.find(o=>o.id==='m1'),c:['공주','웅진','공주(웅진)']};
 const b=index({groups,items:nodes.map(o=>o.id==='m1'?bad:o)});
 assert.equal(makeRound(b,'map','m1',12,1),null);assert.equal(fits(b,'map',1,bad),false);
});
test('등불/불씨: 같은 종류·1시대 이내·형식 일치, 기출 공동 등장 후보 활용',()=>{
 for(let seed=0;seed<100;seed++) for(const game of ['flash','fire','catch','belt','patrol','pot']){
  const x=makeRound(bank,game,'g1',seed,2);verify(x,game);
  for(const o of x.items.filter(o=>!o.ok)){
   const item=bank.byId.get(o.who);
   assert.equal(groups[item.g][0],'사건');
   assert.ok(Math.abs(Number(item.z[0])-2)<=1);
   assert.match(o.t,/다\.$/);
  }
  if(game==='flash'){assert.equal(x.items.length,5);assert.equal(grade(x,x.items.findIndex(o=>!o.ok)),1);}
 }
 // 같은 시대·같은 그룹 가운데 실제 연결 기출에 나타난 후보부터 고른다.
 const x=makeRound(bank,'flash','g1',23,2);
 assert.ok(['g2','g3','g8'].includes(x.items.find(o=>!o.ok).who));
});
test('낯선 손님: 4개 시대 일치, 오답은 같은 종류의 인접 시대만',()=>{
 for(let seed=0;seed<100;seed++){
  const x=makeRound(bank,'guest','g1',seed,2);verify(x,'guest');assert.equal(x.opts.length,5);
  for(const o of x.opts){const item=bank.byId.get(o.who);assert.equal(groups[item.g][0],'사건');assert.equal(Math.abs(Number(item.z[0])-2),o.ok?1:0);}
  assert.equal(grade(x,x.opts.findIndex(o=>o.ok)),1);
 }
});
test('후보 부족: 다른 유형·먼 시대만 남으면 강제로 문제를 만들지 않음',()=>{
 const b=index({groups,items:nodes.filter(o=>!['g2','g3','g4','g8','g9','g10'].includes(o.id))});
 assert.equal(makeRound(b,'flash','g1',3,2),null);
 assert.equal(makeRound(b,'guest','g1',3,2),null);
});
test('새 seed는 기존 seed 범위와 분리하고 저장·복원 시 같은 문제',()=>{
 const r=rng(212);for(let i=0;i<100;i++){const seed=newRoundSeed(r);assert.ok(seed>=0xc0000000&&seed+6<2**32);assert.deepEqual(makeRound(bank,'flash','g1',seed,2),makeStoredRound(bank,'flash','g1',seed,2));}
});
export {bank};

test('긍정형은 엄격 후보 부족 시 기존 후보로 보충하지만 부정형은 보충하지 않는다',()=>{
 const rare=item('rare','대동법','조선사건','3-1',1608,['세금 제도를 정비하였다.','공물을 쌀로 받았다.','공인이 물품을 조달하였다.','지역별로 확대되었다.']);
 const b=index({groups,items:[rare,...nodes.filter(o=>['g2','g3','g8','g9'].includes(o.id)).map(o=>({...o,z:'1-2',g:'고대사건'}))]});
 const x=makeRound(b,'crane','rare',17,3);
 assert.ok(x);assert.equal(x.opts.length,4);
 assert.equal(makeRound(b,'flash','rare',17,3),null);
 assert.equal(makeRound(b,'fire','rare',17,3),null);
 assert.equal(makeRound(b,'guest','rare',17,3),null);
});

import {newRun,choose,round,answer,advance} from '../core/run.js';
import {readFileSync} from 'node:fs';
const balance=JSON.parse(readFileSync(new URL('../data/balance.json',import.meta.url)));
const sparseB={...balance,steps:1,boss:2,stages:[{id:1,games:['flash','guest','map'],boss:['flash'],subs:[{id:'1-1',zones:['1-1'],team:1}]}],foes:[]};
test('영점 stock: 엄격 부정형을 완화하지 않고 같은 시대의 다른 게임으로 파견 끝까지 진행',()=>{
 const b=index({groups,items:[item('solo','동맹','고대사건','1-1',null,['고구려의 제천 행사이다.','가을에 모여 제사를 지냈다.','공동체의 행사였다.'])]});
 assert.equal(fits(b,'flash',1,b.items[0]),false);
 assert.equal(fits(b,'guest',1,b.items[0]),false);
 let log={},tick=0,s=newRun(b,sparseB,log,tick,{seed:1,mate:'red',sub:'1-1'});
 assert.equal(s.phase,'route');assert.ok(s.opts.length>0);assert.ok(s.opts.every(x=>['radio','cipher'].includes(x.game)));
 s=choose(b,sparseB,log,tick,s,0);
 let i=0;while(s.phase!=='end'&&i++<12){
   assert.equal(s.phase,'play');const x=round(b,s);assert.ok(x&&x.key);
   const r=answer(b,sparseB,log,tick,s,x.game==='cipher'?{v:x.key}:x.key);
   assert.ok(r.result.ok);({log,tick,s}=r);s=advance(b,sparseB,log,tick,s);
 }
 assert.equal(s.phase,'end');assert.equal(s.clear,true);assert.equal(s.log.length,balance.q+sparseB.boss);
});
test('문항이 전혀 없는 시대는 진행 불능이나 허위 클리어 대신 조기 귀환',()=>{
 const b=index({groups,items:[]}),s=newRun(b,sparseB,{},0,{seed:1,mate:'red',sub:'1-1'});
 assert.equal(s.phase,'end');assert.equal(s.clear,false);assert.equal(s.q,null);
});
