import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CATALOG,balance,buy,place,reward,cleanHousing,mastery,skillQuality,routeCoins,nearPath} from '../core/housing.js';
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
 assert.equal(place(p,'rug').placed.floor,'rug');assert.equal(CATALOG.length,15);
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
