// 2.5D room: orthographic projection, solid furniture, original character sprites.
import { CATALOG, anchors, selectedResidents, ground } from '../core/housing.js';
import { portrait } from './art.js';
import { owned } from '../core/stage.js';
import {project,actorPose,clampCamera,pinchCamera,ROOM_W,ROOM_H} from '../core/housing-room.js';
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
function wallPanel(item,x=5,y=0){
 const c=item.color,k=item.kind,X=(q,z)=>[x+q,y,z],P=(pts,fill,stroke='none',w=1)=>poly(pts.map(([q,z])=>X(q,z)),fill,stroke,w),L=(a,b,col,w)=>line(X(...a),X(...b),col,w),mark=(q,z,rx,ry,fill)=>oval(x+q,y,z,rx,ry,fill);
 let a=P([[0,49],[6,49],[6,135],[0,135]],c,'#61432d',4);
 if(k==='lattice'){for(let q=.5;q<6;q+=.8)a+=L([q,50],[q,134],'#967249',2);for(let z=63;z<135;z+=14)a+=L([0,z],[6,z],'#967249',1.6);}
 else if(['landscape','sunmoon','city','mural'].includes(k)){
  if(k==='sunmoon')a+=mark(1.5,116,12,12,'#e8a14a')+mark(4.6,115,11,11,'#e8dfbd');
  if(k==='city'){for(let i=0;i<8;i++){const q=.25+i*.7,h=65+(i*37)%57;a+=P([[q,51],[q+.58,51],[q+.58,h],[q,h]],i%2?'#526572':'#3b5363');for(let z=58;z<h-4;z+=10)a+=L([q+.14,z],[q+.44,z],'#f0e1ad',2);}}
  else{a+=P([[.2,51],[1.45,111],[2.5,79],[3.6,123],[5.8,51]],'#304e45')+P([[.2,51],[1.8,87],[3.4,64],[4.8,95],[5.8,51]],'#b7c3a5');if(k==='mural')for(let i=1;i<6;i++)a+=mark(i,65+i%2*7,4,8,'#a9513c');}
 }else if(k==='clock'){a+=mark(3,94,29,28,'#f3e4c2')+L([3,94],[3,116],'#554331',2)+L([3,94],[4,98],'#554331',3);}
 else if(k==='flag'){a+=P([[.4,56],[5.6,56],[5.6,129],[.4,129]],'#f8f5eb')+mark(3,93,15,16,'#ad4344')+P([[2.4,91],[3.6,91],[3.6,82],[2.4,82]],'#385688');for(const q of [1,4.8])for(const z of [65,112])for(let i=0;i<3;i++)a+=L([q-.35,z+i*4],[q+.35,z+i*4],'#3a3630',2);}
 else if(['newspaper','script','timeline','map','books'].includes(k)){a+=P([[.3,53],[5.7,53],[5.7,131],[.3,131]],'#ebd7ae');for(let i=0;i<3;i++)a+=L([.65,119-i*4],[5.25,119-i*4],'#7f5c3e',i===0?4:1.5);for(let i=0;i<5;i++)for(let j=0;j<3;j++)a+=L([.7+j*1.65,64+i*8],[1.75+j*1.65,64+i*8],k==='timeline'?'#617d85':'#877153',k==='books'?4:1.5);if(k==='map')a+=P([[2.8,62],[2.1,86],[3.4,113],[4.3,96],[4.8,69]],'#8d9b71','#6c7651');}
 else if(k==='halo'){a+=mark(3,99,26,29,'#d7b766')+mark(3,101,11,16,'#b46b42')+P([[1.3,61],[4.7,61],[3.5,91],[2.5,91]],'#b46b42');}
 else if(k==='petroglyph'){for(let i=0;i<5;i++){a+=mark(.6+i,82+(i%2)*23,5,7,'#765d47');a+=L([.6+i,78+(i%2)*23],[1.1+i,65+(i%2)*23],'#765d47',2);}}
 else if(k==='banner'){a+=P([[1,61],[5,61],[5,122],[1,122]],'#b44441','#f1cf81',3)+P([[1.45,65],[4.55,65],[4.55,118],[1.45,118]],'#d9ab58')+P([[2.2,73],[3.8,73],[4.3,102],[3,114],[1.7,102]],'#7a3935');}else for(let q=.6;q<5.5;q+=1.3)for(let z=67;z<130;z+=20)a+=P([[q,z],[q+.5,z+8],[q+1,z],[q+.5,z-8]],'#edd1a0',k==='banner'?'#b1423b':'#365b54',1);
 return a;
}
function wall(item,side){
 let a=poly([[0,0,0],[16,0,0],[16,0,159],[0,0,159]],'#e5cca0','#77533a',2)+poly([[0,0,0],[0,16,0],[0,16,159],[0,0,159]],'#f2dcaf','#77533a',2);
 for(const v of [0,4,8,12,16]){a+=line([v,0,0],[v,0,159],'#76543c',8)+line([0,v,0],[0,v,159],'#8c6746',8);}
 for(const z of [8,150])a+=line([0,0,z],[16,0,z],'#845e3e',9)+line([0,0,z],[0,16,z],'#976d45',9);
 for(const v of [2,10]){a+=poly([[0,v,54],[0,v+4.8,54],[0,v+4.8,133],[0,v,133]],'#613f2a','#553b2a',3)+poly([[0,v+.25,58],[0,v+4.55,58],[0,v+4.55,129],[0,v+.25,129]],'#f6e8bc','#a98455',2);for(let y=v+.7;y<v+4.55;y+=.85)a+=line([0,y,58],[0,y,129],'#9f8256',1.5);for(let z=68;z<129;z+=14)a+=line([0,v+.25,z],[0,v+4.55,z],'#9f8256',1.6);}
 a+=wallPanel(item,5,0);
 return side==='left'?'<g transform="translate('+W+' 0) scale(-1 1)">'+a+'</g>':a;
}
function rug(item,center=[8,8]){
 const [cx,cy]=center,c=item.color,k=item.kind;let a=poly([[cx-2.5,cy-2.5,1],[cx+2.5,cy-2.5,1],[cx+2.5,cy+2.5,1],[cx-2.5,cy+2.5,1]],'#795137','#4d3927',2)+poly([[cx-2.32,cy-2.32,2],[cx+2.32,cy-2.32,2],[cx+2.32,cy+2.32,2],[cx-2.32,cy+2.32,2]],c,'#f1d4a3',2.5);
 if(k==='mat'||k==='stripe'){for(let x=cx-2.1;x<cx+2.25;x+=.44)a+=line([x,cy-2.3,2],[x,cy+2.3,2],'#dacc9e',k==='stripe'?2:.65);}
 else for(let x=cx-1.85;x<cx+2;x+=1.23)for(let y=cy-1.85;y<cy+2;y+=1.23){a+=poly([[x-.33,y,2.4],[x,y-.33,2.4],[x+.33,y,2.4],[x,y+.33,2.4]],k==='flower'?'#e8bd87':'#dfdfaa','#f4e6bd',.8);if(k==='lotus')a+=oval(x,y,3,4,2,'#eee0aa');}
 return a;
}
function floor(item,center){
 let a=poly([[0,0,-10],[16,0,-10],[16,16,-10],[0,16,-10]],'#684e37')+poly([[0,16,0],[16,16,0],[16,16,-10],[0,16,-10]],'#946d48')+poly([[16,0,0],[16,16,0],[16,16,-10],[16,0,-10]],'#765237')+poly([[0,0,0],[16,0,0],[16,16,0],[0,16,0]],'#b88a59','#694b34',2);
 for(let y=0;y<16;y++){a+=poly([[0,y,0],[16,y,0],[16,y+1,0],[0,y+1,0]],y%2?'#b98c5c':'#c69a67','#9c754e',.75);for(let x=(y%2)*1.6+1.7;x<16;x+=3.4)a+=line([x,y,0],[x,y+1,0],'#9c754e',.8);}
 return a+rug(item,center);
}
function furniture(item,x,y){
 const c=item.color,k=item.kind;let a=oval(x,y,0,36,12,'#4a3023','none').replace('/>',' opacity=".19"/>');
 if(['table','tea','desk','ink','stone'].includes(k)){
 for(const i of [-.8,.7])for(const j of [-.65,.55])a+=box(x+i,y+j,.15,.16,0,23,'#754a33');
 a+=box(x-1,y-.85,2,1.7,22,5,c);
 a+=box(x-.45,y-.23,.9,.46,28,3,'#efe0bd');if(k==='tea')a+=oval(x+.63,y,34,7,4,'#d6c4a0','#755843');if(k==='ink')a+=box(x+.25,y-.30,.48,.50,28,3,'#382c26');if(k==='stone')a+=box(x-.85,y-.67,1.7,1.34,0,20,'#9a9380');if(k==='desk')a+=box(x-.95,y-.8,1.9,.18,27,7,c);
 a+=line([x,y-.22,31],[x,y+.22,31],'#806c4e',1);
 }else if(['chest','shelf','cabinet','drawers','glass','trunk'].includes(k)){
 const tall=k==='shelf'?65:k==='cabinet'||k==='glass'||k==='drawers'?52:k==='trunk'?22:34;
 a+=box(x-.9,y-.65,1.8,1.3,0,tall,c);
 // On the visible front face, panel divisions and brass fittings.
 for(const z of k==='shelf'?[15,34,53]:[8,tall-6])a+=line([x-.8,y+.66,z],[x+.8,y+.66,z],tint(c,.53),2);
 if(k==='shelf'){for(const z of [16,35])for(let i=0;i<4;i++)a+=line([x-.7+i*.32,y+.68,z],[x-.7+i*.32,y+.68,z+13],['#e3c38f','#6d8d80','#c27754','#e6dec5'][i],4);}
 else {a+=line([x,y+.66,6],[x,y+.66,tall-5],tint(c,.6),2);for(const i of [-.22,.22])a+=oval(x+i,y+.72,tall*.5,2.6,2.6,'#d6b265','#755638');}
 if(k==='drawers')for(let z=12;z<48;z+=12)a+=line([x-.8,y+.66,z],[x+.8,y+.66,z],tint(c,.5),2);if(k==='glass')a+=poly([[x-.8,y+.66,8],[x+.8,y+.66,8],[x+.8,y+.66,47],[x-.8,y+.66,47]],'#9bb2b0','#725443',2);if(k==='cabinet')for(const i of [-.5,.5])a+=oval(x+i,y+.7,31,5,7,'#e3cf9c','#ad9164',1);
 }else if(['plant','blossom'].includes(k)){
 a+=box(x-.44,y-.42,.88,.84,0,12,'#ac704d');
 const [X,Y]=project(x,y,12);a+='<path d="M'+X+' '+Y+'q-5 -15 2 -30" stroke="#775238" stroke-width="5" fill="none"/>';
 for(const [dx,dy,r] of [[-11,-28,11],[6,-37,13],[14,-22,10],[-3,-20,12]])a+='<circle cx="'+(X+dx)+'" cy="'+(Y+dy)+'" r="'+r+'" fill="'+(k==='blossom'?'#e4a3ae':tint(c,dx<0?.85:1.08))+'" stroke="#3b5941"/>';
 }else if(['lamp','incense','oil','lantern','candle','stand'].includes(k)){
 a+=box(x-.44,y-.44,.88,.88,0,7,'#92643f');const [X,Y]=project(x,y,7);
 a+='<path d="M'+X+' '+Y+'v-19" stroke="#80512d" stroke-width="5"/>';
 a+=oval(x,y,27,13,5,c,'#63452f',1.5);if(k==='lantern')a+=box(x-.19,y-.19,.38,.38,25,17,'#d99151');if(k==='stand')a+=box(x-.35,y-.3,.7,.6,34,10,c);if(k==='oil')a+=oval(x,y,35,8,12,'#e7cfad','#7d6749');a+=oval(x,y,31,7,3,'#ffda87');
 if(k!=='incense')a+='<path d="M'+X+' '+(Y-24)+'q-9 -7 0 -19q10 13 0 19" fill="#ffd176" stroke="#c27438"/>';
 else a+='<path d="M'+X+' '+(Y-27)+'q-13 -10 1 -18t-2 -18" stroke="#e8dbc1" stroke-width="2" opacity=".8" fill="none"/>';
 }else if(['bench','chair','sofa'].includes(k)){
 const w=k==='sofa'?2:1.55;a+=box(x-w/2,y-.58,w,1.16,0,14,c);if(k!=='bench')a+=box(x-w/2,y-.7,w,.25,14,24,tint(c,.87));if(k==='sofa')for(const u of [-.92,.69])a+=box(x+u,y-.58,.22,1.16,14,10,c);
 }else if(['mirror','crown','bell','seal','bird','fort','ship','book','gramophone','radio','tv','typewriter','clock'].includes(k)){
 a+=box(x-.8,y-.6,1.6,1.2,0,12,'#806044');const [X,Y]=project(x,y,12);
 const path=(d,fill,stroke='#60482e')=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.6" stroke-linejoin="round"/>';
 if(k==='mirror'||k==='clock')a+=oval(x,y,38,20,22,c,'#765739',4)+oval(x,y,38,13,15,k==='clock'?'#f5e7c6':'#cfcd9b','#735b3d')+line([x,y,38],[x,y,48],'#483927',2);
 else if(k==='crown')a+=path('M'+(X-22)+' '+Y+'l0 -13 8 -1 4 -22 5 14 5 -22 6 22 6 -13 4 22 7 2 0 13Z',c);
 else if(k==='bell')a+=path('M'+(X-20)+' '+Y+'Q'+(X-6)+' '+(Y-15)+' '+(X-8)+' '+(Y-37)+'h16Q'+(X+6)+' '+(Y-15)+' '+(X+20)+' '+Y+'Z',c);
 else if(k==='seal')a+=box(x-.45,y-.45,.9,.9,12,13,c)+oval(x,y,36,12,13,c,'#7d633c',2);
 else if(k==='bird')a+=path('M'+(X-19)+' '+(Y-12)+'q18 5 22 -8l-15 -16 20 12 12 -6 -7 15 8 8 -16 -5 -12 15Z',c);
 else if(k==='fort'){a+=box(x-.85,y-.7,1.7,1.4,12,24,c);for(let i=0;i<3;i++)a+=box(x-.8+i*.56,y+.38,.34,.30,36,8,c);}
 else if(k==='ship'){
 a+=path('M'+(X-31)+' '+(Y-6)+'l13 -13 33 -2 16 12 -12 11h-33z',c)+path('M'+(X-22)+' '+(Y-13)+'q4 -21 22 -22t22 22l-8 4h-28z','#786247','#47382b');
 for(let i=0;i<5;i++)a+=path('M'+(X-17+i*8)+' '+(Y-29)+'l4 -7 3 7z','#a7987b');
 for(let i=0;i<4;i++)a+=path('M'+(X-17+i*9)+' '+(Y-6)+'l-3 11 2 0 4 -11z','#68472f');
 a+=path('M'+(X+21)+' '+(Y-18)+'l6 -15 8 -4 5 5 -4 5 -7 -1 -4 13z','#957148');a+=path('M'+(X+37)+' '+(Y-34)+'l5 1 -2 3z','#bf3c36');
 }
 else if(k==='book')a+=box(x-.7,y-.48,1.4,.96,12,8,c)+line([x,y-.45,21],[x,y+.45,21],'#e0d2a6',3);
 else if(k==='gramophone')a+=box(x-.65,y-.5,1.3,1,12,10,c)+path('M'+X+' '+(Y-10)+'q0 -15 11 -19l13 -10 4 14 -9 8 -15 2 -3 7z',c);
 else {a+=box(x-.78,y-.48,1.56,.96,12,k==='typewriter'?12:32,c);if(k==='tv')a+=poly([[x-.58,y+.49,18],[x+.58,y+.49,18],[x+.58,y+.49,38],[x-.58,y+.49,38]],'#334a51','#2b3536',2);else for(let i=0;i<4;i++)a+=line([x-.53+i*.33,y+.49,18],[x-.53+i*.33,y+.49,k==='typewriter'?24:37],'#dfc7a2',2);}
 }else {
 const [X,Y]=project(x,y,0);const hh=['vase','ewer'].includes(k)?48:k==='moon'?36:33;
 a+='<path d="M'+(X-9)+' '+(Y-hh)+'Q'+(X-10)+' '+(Y-hh+12)+' '+(X-21)+' '+(Y-20)+'Q'+(X-26)+' '+(Y-2)+' '+X+' '+Y+'Q'+(X+26)+' '+(Y-2)+' '+(X+21)+' '+(Y-20)+'Q'+(X+10)+' '+(Y-hh+12)+' '+(X+9)+' '+(Y-hh)+'Z" fill="'+c+'" stroke="#634c3a" stroke-width="2"/>';
 a+=oval(x,y,hh,9,3,tint(c,.5),'#513e2d',1.5);
 a+=oval(x,y,hh-19,15,4,'none',tint(c,1.3),1.5);
 if(k==='ewer')a+='<path d="M'+(X+14)+' '+(Y-15)+'q25 -20 8 -27l-11 12" fill="none" stroke="'+c+'" stroke-width="5"/>';
 if(k==='pot')for(let j=-2;j<=2;j++)a+='<path d="M'+(X+j*5)+' '+(Y-24)+'l5 14" stroke="#674a36" stroke-width="1.2"/>';
 }return a;
}
export function itemPicture(item){
 let body,view;
 if(item.slot==='floor'){body=rug(item,[8,8]);view='300 300 250 130';}
 else if(item.slot==='wall'){body=wallPanel(item,5,0);view='525 100 165 175';}
 else{body=furniture(item,8,8);view='365 295 120 90';}
 return '<svg viewBox="'+view+'" aria-hidden="true">'+body+'</svg>';
}
function scene(D,S,selected){
 const h=S.housing,item=slot=>BY.get(h.placed[slot]),people=D.cast||{},roster=D.B?owned(D.B,S.star||{}):Object.keys(people);
 const residents=selectedResidents(h,roster,[S.mate,...(S.team||[])]).filter(x=>people[x]);
 const objects=Object.entries(h.layout).filter(([id])=>ground(BY.get(id))).map(([id,[x,y]])=>'<g data-depth="'+(x+y)+'" data-furniture="'+id+'" data-act="house-select" data-item="'+id+'" class="room-furniture'+(id===selected?' selected':'')+'">'+furniture(BY.get(id),x,y)+'</g>').join('');
 const active=BY.get(selected),cells=ground(active)?anchors.flatMap(y=>anchors.map(x=>{const used=Object.entries(h.layout).some(([id,p])=>id!==selected&&p[0]===x&&p[1]===y);const [px,py]=project(x,y,3),label=String.fromCharCode(65+anchors.indexOf(x))+(anchors.indexOf(y)+1);return used?'':'<g class="room-cell" data-act="house-move" data-item="'+selected+'" data-x="'+x+'" data-y="'+y+'">'+poly([[x-1.2,y-1.2,1],[x+1.2,y-1.2,1],[x+1.2,y+1.2,1],[x-1.2,y+1.2,1]],'#fff0a955','#8c692c',1.5)+'<text x="'+px+'" y="'+py+'" text-anchor="middle" fill="#684e27" font-size="12" font-weight="700" pointer-events="none">'+label+'</text></g>';})).join(''):'';
 const actors=residents.map((id,i)=>{const p=actorPose(i,0,true);return '<g data-resident="'+id+'" data-depth="'+p.depth+'" transform="'+p.position+'"><ellipse cy="-1" rx="17" ry="6" fill="#432f20" opacity=".23"/><g class="room-step"><svg x="-31" y="-92" width="62" height="92" overflow="visible">'+portrait(id,{cls:'room-sprite',mood:3})+'</svg></g></g>';}).join('');
 return '<svg class="room-scene" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="입체 숙소와 복구반 주민"><defs><radialGradient id="roomGlow"><stop stop-color="#f8eccc"/><stop offset="1" stop-color="#d4bc93"/></radialGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#roomGlow)"/><g class="room-camera">'+wall(item('wall'),h.wallSide)+floor(item('floor'),h.floorPos)+'<g class="room-grid">'+cells+'</g><g class="room-depth">'+objects+actors+'</g></g></svg>';
}
let camera={zoom:1,x:0,y:0};
export function roomMarkup(D,S,selected){
 return '<housing-diorama class="house-room" aria-label="꾸민 숙소">'+scene(D,S,selected)+'<div class="room-tools"><button type="button" data-room="out" aria-label="축소">−</button><button type="button" data-room="fit" aria-label="원래 크기">100%</button><button type="button" data-room="in" aria-label="확대">+</button></div></housing-diorama>';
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
 scene.onpointerdown=e=>{if(pointers.size>=2||e.target.closest("[data-act]"))return;scene.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));begin();};
 scene.onpointermove=e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,local(e));const p=[...pointers.values()];if(p.length===2&&gesture?.d){camera=pinchCamera(gesture,[(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2],Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]));clamp();}else if(p.length===1&&gesture?.p&&camera.zoom>1){camera.x=gesture.x+p[0][0]-gesture.p[0];camera.y=gesture.y+p[0][1]-gesture.p[1];clamp();}};
 scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{pointers.delete(e.pointerId);begin();};
 const frame=now=>{if(!this.isConnected)return;if(!document.hidden&&!reduced.matches)seconds+=Math.min(.10,(now-last)/1000);last=now;actors.forEach((g,i)=>{const p=actorPose(i,seconds,reduced.matches);g.setAttribute('transform',p.position);g.dataset.depth=p.depth.toFixed(3);g.dataset.x=p.x.toFixed(3);g.dataset.y=p.y.toFixed(3);g.querySelector('.room-step').setAttribute('transform',p.step);});const sorted=[...furniture,...actors].sort((a,b)=>Number(a.dataset.depth)-Number(b.dataset.depth)),key=sorted.map(a=>a.dataset.resident??furniture.indexOf(a)).join('|');if(key!==prevSort){sorted.forEach(g=>depth.append(g));prevSort=key;}raf=requestAnimationFrame(frame);};
 raf=requestAnimationFrame(frame);this._stop=()=>cancelAnimationFrame(raf);
 }
 disconnectedCallback(){this._stop?.();this.onclick=null;}
});
