import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CATALOG,balance,buy,place,reward,cleanHousing,mastery,skillQuality,routeCoins,nearPath,moveFurniture,storeFurniture,moveRug,moveWall,toggleResident,selectedResidents,bossDrop,MAX_FURNITURE,MAX_RESIDENTS,anchors} from '../core/housing.js';
import {empty,clean} from '../core/save.js';
import {pack,unpack} from '../core/pack.js';
const data=name=>JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const B={...data('balance'),stages:data('stages'),foes:data('boss'),story:data('story'),raid:data('raid'),past:{byId:new Map()}};
const bank={byId:new Map(),byZone:new Map()};
test('correct answers matter more than optional talents',()=>{
 assert.equal(mastery(0,60),0);assert.equal(mastery(1,0),75);assert.equal(mastery(1,60),100);
 assert.equal(mastery(1,60,true),85);assert.equal(mastery(.5,60),50);
 assert.equal(reward(cleanHousing(null),100,false).points,0);
});
test('regular clears accumulate; practice pays new best only',()=>{
 let h=cleanHousing(null);for(let i=0;i<5;i++)h=reward(h,100,true).h;
 assert.equal(balance(h),100);assert.equal(reward(h,100,true,true,100).points,0);
 assert.equal(reward(h,100,true,true,75).points,5);
});
test('purchases cannot be duplicated, overspent, or place wrong slot',()=>{
 let h=cleanHousing(null);assert.equal(buy(h,'rug').ok,false);assert.equal(place(h,'rug'),h);
 h=reward(h,100,true).h;for(let i=0;i<4;i++)h=reward(h,100,true).h;
 const r=buy(h,'rug');assert.equal(r.ok,true);assert.equal(balance(r.h),35);assert.equal(r.h.placed.floor,'rug');
 assert.equal(buy(r.h,'rug').ok,false);assert.equal(buy(r.h,'screen').ok,false);
 const p=place(r.h,'mat');assert.equal(p.placed.floor,'mat');assert.equal(balance(p),35);
 assert.equal(place(p,'rug').placed.floor,'rug');assert.equal(CATALOG.length,87);
});
test('legacy save migrates, JSON/link export roundtrip, malformed purchases sanitized',()=>{
 const old={...empty(B),arts:{map:100,climb:80}};delete old.housing;
 const m=clean(bank,B,old);assert.equal(m.housing.earned,18);
 m.housing=reward(m.housing,100,true).h; m.housing=reward(m.housing,100,true).h;m.housing=reward(m.housing,100,true).h;
 m.housing=buy(m.housing,'rug').h;assert.equal(balance(m.housing),13);
 const round=clean(bank,B,unpack(pack(m)));
 assert.deepEqual(round.housing,m.housing);assert.deepEqual(round.arts,m.arts);
 const broken=cleanHousing({v:1,earned:70,owned:['bad','rug','rug','screen'],placed:{floor:'screen',left:'rug'}});
 assert.equal(balance(broken),5);assert.equal(broken.placed.floor,'mat');assert.equal(broken.placed.left,'table');
});
test('map route hits generated coin from default spawn; no duplicate coordinates; accessible fallback',()=>{
 const points=[[40,60],[24,15],[90,50],[60,91]],coins=routeCoins(points);
 assert.ok(coins.length>2);
 for(const p of points)assert.ok(coins.some(c=>nearPath([c.a,c.b],[46,97],p)));
 assert.ok(coins.every(c=>c.a>=7&&c.a<=93&&c.b>=7&&c.b<=93));
 assert.ok(coins.every((c,i)=>coins.slice(i+1).every(d=>Math.hypot(c.a-d.a,c.b-d.b)>=5)));
});

test('correct solution earns skill without unrelated taps; decorative actions capped',()=>{
 assert.equal(skillQuality(1,0,0,0,0),36);
 assert.equal(mastery(1,skillQuality(1,0,0,0,0)),90);
 assert.equal(skillQuality(1,1,0,0,300),42);
 assert.equal(skillQuality(1,1,0,24,0),60);
 assert.ok(skillQuality(1,1,3,0,300)<skillQuality(1,4,0,0,0));
 assert.equal(mastery(0,skillQuality(0,0,0,1000,1000)),0);
});

test('catalog contains six eras and two non-purchasable rewards per boss',()=>{assert.equal(new Set(CATALOG.map(x=>x.id)).size,87);for(let i=1;i<=6;i++){assert.equal(CATALOG.filter(x=>x.era===i&&!x.boss).length,10);assert.equal(CATALOG.filter(x=>x.boss==='b'+i).length,2);}const h=cleanHousing(null);assert.equal(buy(h,'b1-victory').ok,false);assert.equal(bossDrop(h,'b1',false).h,h);const dropped=bossDrop(h,'b1',true);assert.equal(dropped.items.length,2);assert.equal(balance(dropped.h),0);assert.equal(bossDrop(dropped.h,'b1',true).items.length,0);assert.ok(cleanHousing(null,{}, {b1:1}).owned.includes('b1-crown'));assert.ok(!cleanHousing(dropped.h).owned.includes('b1-crown'));});
test('multiple furnishing positions, moving and storing keep inventory and points',()=>{let h=cleanHousing({v:1,earned:1000,owned:[],placed:{}});h=buy(h,'e1-grain').h;h=buy(h,'e2-celadon').h;assert.equal(Object.keys(h.layout).length,5);const before=balance(h);assert.equal(moveFurniture(h,'e1-grain',14,2),h);h=moveFurniture(h,'e1-grain',5,5);assert.deepEqual(h.layout['e1-grain'],[5,5]);h=storeFurniture(h,'e1-grain');assert.ok(h.owned.includes('e1-grain'));assert.equal(balance(h),before);h=place(h,'e1-grain');assert.ok(h.layout['e1-grain']);assert.equal(moveFurniture(h,'e1-grain',0,0),h);assert.deepEqual(moveRug(h,11,5).floorPos,[11,5]);assert.equal(moveWall(h,'left').wallSide,'left');assert.equal(h.wallSide,'right');});
test('capacity and occupied anchors enforced, v2 recovery filters invalid coordinates',()=>{let h=cleanHousing({v:1,earned:10000,owned:[],placed:{}});for(const x of CATALOG.filter(x=>!x.boss&&x.price>0&&x.slot!=='floor'&&x.slot!=='wall'))h=buy(h,x.id).h;assert.equal(Object.keys(h.layout).length,MAX_FURNITURE);const cells=Object.values(h.layout).map(p=>p.join(','));assert.equal(new Set(cells).size,cells.length);const list=Object.keys(h.layout),bad={...h,layout:{...h.layout,[list[0]]:[0,0],[list[1]]:h.layout[list[2]]}};const fixed=cleanHousing(bad);assert.equal(Object.keys(fixed.layout).length,MAX_FURNITURE-2);assert.equal(balance(fixed),balance(h));});
test('resident selections are independent of combat team and constrained to unlocked roster',()=>{const roster=['a','b','c','d','e','f','g'];let h=cleanHousing(null);assert.deepEqual(selectedResidents(h,roster,['c']),['c','a','b','d']);h=toggleResident(h,'c',roster,['c']);assert.deepEqual(h.residents,['a','b','d']);for(const id of ['e','f','g'])h=toggleResident(h,id,roster);assert.equal(h.residents.length,MAX_RESIDENTS);assert.equal(toggleResident(h,'c',roster),h);assert.equal(toggleResident(h,'locked',roster),h);assert.deepEqual(cleanHousing(h,{}, {},['a','b']).residents,['a','b']);});

test('real boss settlement drops rewards once and save migration keeps them',async()=>{
 const {settle}=await import('../core/stage.js');const before=empty(B);
 const run={sub:'b1',mate:'red',team:['red','blue','yellow','first'],log:[],clear:false,best:0,bond:0,own:{}};
 const lose=settle(B,before,run);assert.ok(!lose.S.housing.owned.includes('b1-victory'));
 const win=settle(B,before,{...run,clear:true});assert.equal(win.ev.drops.length,2);assert.equal(win.S.star.b1,1);assert.ok(win.S.housing.owned.includes('b1-victory'));
 const again=settle(B,win.S,{...run,clear:true});assert.equal(again.ev.drops.length,0);assert.equal(again.S.housing.owned.length,win.S.housing.owned.length);
 const loaded=clean(bank,B,unpack(pack(win.S)));assert.ok(loaded.housing.owned.includes('b1-victory'));
});
test('expanded layout and explicit resident selection survive real save link serialization',()=>{let S=empty(B);S.housing=cleanHousing({v:1,earned:1000,owned:[],placed:{}});S.housing=buy(S.housing,'e4-gramophone').h;S.housing=moveFurniture(S.housing,'e4-gramophone',11,11);S.housing=moveRug(S.housing,5,11);S.housing=moveWall(S.housing,'left');S.housing=toggleResident(S.housing,'red',['red','blue','yellow']);const r=clean(bank,B,unpack(pack(S)));assert.deepEqual(r.housing,S.housing);});
