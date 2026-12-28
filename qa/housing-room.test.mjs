import test from 'node:test';
import assert from 'node:assert/strict';
import {project,walkAt,fixtures,routes,clampCamera,pinchCamera,actorPose} from '../core/housing-room.js';
test('isometric projection preserves ground motion and height',()=>{assert.deepEqual(project(0,0),[425,200]);assert.deepEqual(project(10,10),[425,410]);assert.deepEqual(project(4,3,20),[448,253.5]);});
test('6 resident routes continuously stay inside room and outside merchandise',()=>{for(let i=0;i<6;i++){let prior=walkAt(i,0);for(let t=.05;t<60;t+=.05){const a=walkAt(i,t);assert.ok(a.x>=.59&&a.x<=15.41&&a.y>=.59&&a.y<=15.41);for(const [x,y] of [2,5,8,11,14].flatMap(x=>[2,5,8,11,14].map(y=>[x,y])))assert.ok(Math.hypot(x-a.x,y-a.y)>1.2);assert.ok(Math.hypot(a.x-prior.x,a.y-prior.y)<.07);prior=a;}}});
test('separate paths keep residents apart at all sample times',()=>{for(let t=0;t<60;t+=.05){const p=routes.map((_,i)=>walkAt(i,t));for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)assert.ok(Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y)>.8);}});

test('zoom and pinch clamp to image bounds and preserve zoom anchor',()=>{assert.deepEqual(clampCamera({zoom:0.5,x:300,y:300}),{zoom:1,x:0,y:0});assert.deepEqual(clampCamera({zoom:5,x:999,y:-999}),{zoom:2.5,x:637.5,y:-427.5});const p=pinchCamera({zoom:1,d:100,mx:425,my:285,x:0,y:0},[425,285],200);assert.deepEqual(p,{zoom:2,x:0,y:0});assert.deepEqual(pinchCamera({zoom:1,d:100,mx:325,my:285,x:0,y:0},[325,285],200),{zoom:2,x:100,y:0});});
test('reduced motion leaves sprites stationary and upright',()=>{assert.deepEqual(actorPose(1,0,true),actorPose(1,12,true));});
