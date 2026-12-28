// 2.5D room: orthographic projection, solid furniture, original character sprites.
import { CATALOG } from '../core/housing.js';
import { portrait } from './art.js';
import { owned } from '../core/stage.js';
import {project,actorPose,fixtures,clampCamera,pinchCamera,ROOM_W,ROOM_H} from '../core/housing-room.js';
const BY=new Map(CATALOG.map(x=>[x.id,x]));
const W=ROOM_W,H=ROOM_H;

const pos=(x,y,z=0)=>project(x,y,z).join(',');
const poly=(pts,fill,stroke='#664a37',width=1.4)=>'<polygon points="'+pts.map(p=>pos(...p)).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
const line=(a,b,c,w=1)=>'<path d="M'+pos(...a)+'L'+pos(...b)+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
const tint=(hex,k)=>'#'+hex.slice(1).match(/../g).map(x=>Math.max(0,Math.min(255,Math.round(parseInt(x,16)*k))).toString(16).padStart(2,'0')).join('');
function box(x,y,w,d,z,h,c){
 return poly([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],tint(c,.72))+
 poly([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],tint(c,.88))+
 poly([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],tint(c,1.12));
}
function oval(x,y,z,rx,ry,fill,stroke='none',width=1){const [a,b]=project(x,y,z);return '<ellipse cx="'+a+'" cy="'+b+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'}
function wall(item){
 const c=item.color;
 let a=poly([[0,0,0],[10,0,0],[10,0,159],[0,0,159]],'#e5cca0','#77533a',2);
 a+=poly([[0,0,0],[0,10,0],[0,10,159],[0,0,159]],'#f2dcaf','#77533a',2);
 for(const v of [0,5,10]){a+=line([v,0,0],[v,0,159],'#76543c',8)+line([0,v,0],[0,v,159],'#8c6746',8)}
 for(const z of [8,150]){a+=line([0,0,z],[10,0,z],'#845e3e',9)+line([0,0,z],[0,10,z],'#976d45',9)}
 // Recessed lattice window on left wall, active hanging on right wall.
 a+=poly([[0,2,54],[0,7.7,54],[0,7.7,133],[0,2,133]],'#613f2a','#553b2a',3);
 a+=poly([[0,2.25,58],[0,7.45,58],[0,7.45,129],[0,2.25,129]],'#f6e8bc','#a98455',2);
 for(let y=2.7;y<7.45;y+=.85)a+=line([0,y,58],[0,y,129],'#9f8256',1.5);
 for(let z=68;z<129;z+=14)a+=line([0,2.25,z],[0,7.45,z],'#9f8256',1.6);
 a+=poly([[2,0,55],[8.3,0,55],[8.3,0,135],[2,0,135]],c,'#61432d',4);
 if(item.id==='window'){for(let x=2.5;x<8.3;x+=.8)a+=line([x,0,56],[x,0,134],'#967249',2);for(let z=66;z<135;z+=14)a+=line([2,0,z],[8.3,0,z],'#967249',1.6);}
 else if(item.id==='screen'){
 a+=poly([[2.2,0,57],[3.7,0,110],[5.0,0,76],[6.5,0,119],[8.1,0,57]],'#304e45','none');
 a+=poly([[2.2,0,57],[4.2,0,86],[5.9,0,64],[7.1,0,93],[8.1,0,57]],'#b7c3a5','none');
 for(const x of [4.1,6.2])a+=line([x,0,55],[x,0,135],'#59452e',2);
 }else for(let x=2.5;x<8;x+=1.3)for(let z=67;z<130;z+=20)a+=poly([[x,0,z],[x+.5,0,z+8],[x+1,0,z],[x+.5,0,z-8]],'#edd1a0','#365b54',1);
 return a;
}
function floor(item){
 let a=poly([[0,0,-10],[10,0,-10],[10,10,-10],[0,10,-10]],'#684e37')+
 poly([[0,10,0],[10,10,0],[10,10,-10],[0,10,-10]],'#946d48')+
 poly([[10,0,0],[10,10,0],[10,10,-10],[10,0,-10]],'#765237');
 a+=poly([[0,0,0],[10,0,0],[10,10,0],[0,10,0]],'#b88a59','#694b34',2);
 for(let y=0;y<10;y++){a+=poly([[0,y,0],[10,y,0],[10,y+1,0],[0,y+1,0]],y%2?'#b98c5c':'#c69a67','#9c754e',.75);for(let x=(y%2)*1.6+1.7;x<10;x+=3.4)a+=line([x,y,0],[x,y+1,0],'#9c754e',.8);}
 const c=item.color;
 a+=poly([[2.4,2.4,1],[7.6,2.4,1],[7.6,7.6,1],[2.4,7.6,1]],'#795137','#4d3927',2);
 a+=poly([[2.58,2.58,2],[7.42,2.58,2],[7.42,7.42,2],[2.58,7.42,2]],c,'#f1d4a3',2.5);
 for(let x=3.15;x<7.4;x+=1.23)for(let y=3.15;y<7.4;y+=1.23){
 if(item.id==='mat')a+=line([x,2.6,2],[x,7.4,2],'#dacc9e',.6);
 else a+=poly([[x-.33,y,2.4],[x,y-.33,2.4],[x+.33,y,2.4],[x,y+.33,2.4]],item.id==='rug'?'#e8bd87':'#dfdfaa','#f4e6bd',.8);
 }
 return a;
}
function furniture(item,x,y){
 const c=item.color;let a=oval(x,y,0,36,12,'#4a3023','none').replace('/>',' opacity=".19"/>');
 if(item.id==='table'){
 for(const i of [-.8,.7])for(const j of [-.65,.55])a+=box(x+i,y+j,.15,.16,0,23,'#754a33');
 a+=box(x-1,y-.85,2,1.7,22,5,c);
 a+=box(x-.45,y-.23,.9,.46,28,3,'#efe0bd');
 a+=line([x,y-.22,31],[x,y+.22,31],'#806c4e',1);
 }else if(['chest','shelf','cabinet'].includes(item.id)){
 const tall=item.id==='shelf'?65:item.id==='cabinet'?49:34;
 a+=box(x-.9,y-.65,1.8,1.3,0,tall,c);
 // On the visible front face, panel divisions and brass fittings.
 for(const z of item.id==='shelf'?[15,34,53]:[8,tall-6])a+=line([x-.8,y+.66,z],[x+.8,y+.66,z],tint(c,.53),2);
 if(item.id==='shelf'){for(const z of [16,35])for(let i=0;i<4;i++)a+=line([x-.7+i*.32,y+.68,z],[x-.7+i*.32,y+.68,z+13],['#e3c38f','#6d8d80','#c27754','#e6dec5'][i],4);}
 else {a+=line([x,y+.66,6],[x,y+.66,tall-5],tint(c,.6),2);for(const i of [-.22,.22])a+=oval(x+i,y+.72,tall*.5,2.6,2.6,'#d6b265','#755638');}
 if(item.id==='cabinet')for(const i of [-.5,.5])a+=oval(x+i,y+.7,31,5,7,'#e3cf9c','#ad9164',1);
 }else if(item.id==='bonsai'){
 a+=box(x-.44,y-.42,.88,.84,0,12,'#ac704d');
 const [X,Y]=project(x,y,12);a+='<path d="M'+X+' '+Y+'q-5 -15 2 -30" stroke="#775238" stroke-width="5" fill="none"/>';
 for(const [dx,dy,r] of [[-11,-28,11],[6,-37,13],[14,-22,10],[-3,-20,12]])a+='<circle cx="'+(X+dx)+'" cy="'+(Y+dy)+'" r="'+r+'" fill="'+tint(c,dx<0?.85:1.08)+'" stroke="#3b5941"/>';
 }else if(item.id==='lamp'||item.id==='incense'){
 a+=box(x-.44,y-.44,.88,.88,0,7,'#92643f');const [X,Y]=project(x,y,7);
 a+='<path d="M'+X+' '+Y+'v-19" stroke="#80512d" stroke-width="5"/>';
 a+=oval(x,y,27,13,5,c,'#63452f',1.5);a+=oval(x,y,31,7,3,'#ffda87');
 if(item.id==='lamp')a+='<path d="M'+X+' '+(Y-24)+'q-9 -7 0 -19q10 13 0 19" fill="#ffd176" stroke="#c27438"/>';
 else a+='<path d="M'+X+' '+(Y-27)+'q-13 -10 1 -18t-2 -18" stroke="#e8dbc1" stroke-width="2" opacity=".8" fill="none"/>';
 }else {
 const [X,Y]=project(x,y,0);const hh=item.id==='vase'?48:36;
 a+='<path d="M'+(X-9)+' '+(Y-hh)+'Q'+(X-10)+' '+(Y-hh+12)+' '+(X-21)+' '+(Y-20)+'Q'+(X-26)+' '+(Y-2)+' '+X+' '+Y+'Q'+(X+26)+' '+(Y-2)+' '+(X+21)+' '+(Y-20)+'Q'+(X+10)+' '+(Y-hh+12)+' '+(X+9)+' '+(Y-hh)+'Z" fill="'+c+'" stroke="#634c3a" stroke-width="2"/>';
 a+=oval(x,y,hh,9,3,tint(c,.5),'#513e2d',1.5);
 a+=oval(x,y,hh-19,15,4,'none',tint(c,1.3),1.5);
 }return a;
}
function scene(D,S){
 const item=slot=>BY.get(S.housing.placed[slot]);const people=D.cast||{};
 const roster=D.B?owned(D.B,S.star||{}):Object.keys(people);
 const residents=[...new Set([S.mate,...(S.team||[]),...roster])].filter(x=>roster.includes(x)&&people[x]).slice(0,4);
 const objects=Object.entries(fixtures).map(([slot,[x,y]])=>'<g data-depth="'+(x+y)+'">'+furniture(item(slot),x,y)+'</g>').join('');
 const actors=residents.map((id,i)=>'<g data-resident="'+id+'" data-depth="0"><ellipse cy="-1" rx="17" ry="6" fill="#432f20" opacity=".23"/><g class="room-step"><svg x="-31" y="-92" width="62" height="92" overflow="visible">'+portrait(id,{cls:'room-sprite',mood:3})+'</svg></g></g>').join('');
 return '<svg class="room-scene" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="입체 숙소와 복구반 주민"><defs><radialGradient id="roomGlow"><stop stop-color="#f8eccc"/><stop offset="1" stop-color="#d4bc93"/></radialGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#roomGlow)"/><g class="room-camera">'+wall(item('wall'))+floor(item('floor'))+'<g class="room-depth">'+objects+actors+'</g></g></svg>';
}
let camera={zoom:1,x:0,y:0};
export function roomMarkup(D,S){
 return '<housing-diorama class="house-room" aria-label="꾸민 숙소">'+scene(D,S)+'<div class="room-tools"><button type="button" data-room="out" aria-label="축소">−</button><button type="button" data-room="fit" aria-label="원래 크기">100%</button><button type="button" data-room="in" aria-label="확대">+</button></div></housing-diorama>';
}
if(typeof customElements!=='undefined'&&!customElements.get('housing-diorama'))customElements.define('housing-diorama',class extends HTMLElement{
 connectedCallback(){
 const scene=this.querySelector('svg.room-scene'),cam=this.querySelector('.room-camera'),depth=this.querySelector('.room-depth'),fit=this.querySelector('[data-room=fit]'),actors=[...depth.querySelectorAll('[data-resident]')],furniture=[...depth.querySelectorAll('g[data-depth]:not([data-resident])')];
 const pointers=new Map();let gesture=null,last=performance.now(),seconds=0,raf=0,prevSort='';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=()=>{camera=clampCamera(camera);cam.setAttribute('transform','translate('+(W/2+camera.x)+' '+(H/2+camera.y)+') scale('+camera.zoom+') translate('+(-W/2)+' '+(-H/2)+')');fit.textContent=Math.round(camera.zoom*100)+'%';this.querySelector('[data-room=out]').disabled=camera.zoom<=1;this.querySelector('[data-room=in]').disabled=camera.zoom>=2.5;};
 const zoom=n=>{camera.zoom=n;clamp();};clamp();
 this.onclick=e=>{const b=e.target.closest('[data-room]');if(!b)return;e.stopPropagation();if(b.dataset.room==='fit'){camera={zoom:1,x:0,y:0};clamp();}else zoom(camera.zoom+(b.dataset.room==='in'?.25:-.25));};
 const local=e=>{const r=scene.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];};
 const begin=()=>{const p=[...pointers.values()];gesture=p.length===2?{d:Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]),mx:(p[0][0]+p[1][0])/2,my:(p[0][1]+p[1][1])/2,...camera}:p.length===1?{p:p[0],...camera}:null;};
 scene.onpointerdown=e=>{if(pointers.size>=2)return;scene.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));begin();};
 scene.onpointermove=e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,local(e));const p=[...pointers.values()];if(p.length===2&&gesture?.d){camera=pinchCamera(gesture,[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]));clamp();}else if(p.length===1&&gesture?.p&&camera.zoom>1){camera.x=gesture.x+p[0][0]-gesture.p[0];camera.y=gesture.y+p[0][1]-gesture.p[1];clamp();}};
 scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{pointers.delete(e.pointerId);begin();};
 const frame=now=>{if(!this.isConnected)return;if(!document.hidden&&!reduced.matches)seconds+=Math.min(.10,(now-last)/1000);last=now;actors.forEach((g,i)=>{const p=actorPose(i,seconds,reduced.matches);g.setAttribute('transform',p.position);g.dataset.depth=p.depth.toFixed(3);g.dataset.x=p.x.toFixed(3);g.dataset.y=p.y.toFixed(3);g.querySelector('.room-step').setAttribute('transform',p.step);});const sorted=[...furniture,...actors].sort((a,b)=>Number(a.dataset.depth)-Number(b.dataset.depth)),key=sorted.map(a=>a.dataset.resident??furniture.indexOf(a)).join('|');if(key!==prevSort){sorted.forEach(g=>depth.append(g));prevSort=key;}raf=requestAnimationFrame(frame);};
 raf=requestAnimationFrame(frame);this._stop=()=>cancelAnimationFrame(raf);
 }
 disconnectedCallback(){this._stop?.();this.onclick=null;}
});
