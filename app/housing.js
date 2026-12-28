import { CATALOG, balance, ground, anchors, selectedResidents, MAX_FURNITURE, MAX_RESIDENTS } from '../core/housing.js';
import { ERAS,BOSS_NAMES,ITEM } from '../core/housing-catalog.js';
import { owned } from '../core/stage.js';
import { portrait } from './art.js';
import { top, esc } from './ui.js';
import { roomMarkup,itemPicture } from './housing-room.js';

let tab='owned',selected=null;
export function setHouseTab(t){if(t==='owned'||t==='boss'||ERAS.some((_,i)=>String(i)===t))tab=t;}
export function selectHouseItem(id){selected=ITEM.has(id)?id:null;}
export function housing(D,S){
 top('<h1>복구반 숙소</h1>');
 const h=S.housing,b=balance(h),roster=D.B?owned(D.B,S.star||{}):Object.keys(D.cast||{}),residents=selectedResidents(h,roster,[S.mate,...(S.team||[])]),active=h.owned.includes(selected)?ITEM.get(selected):null;
 const positions=Object.keys(h.layout).length;
 const activeInRoom=x=>ground(x)?!!h.layout[x.id]:h.placed[x.slot]===x.id;
 const btn=(id,label,disabled=false)=>'<button class="btn" data-act="house-tab" data-item="'+id+'" aria-pressed="'+(tab===id)+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
 const card=x=>{const own=h.owned.includes(x.id),on=activeInRoom(x);return '<article class="house-card'+(x.boss?' rare':'')+'">'+itemPicture(x)+'<b>'+esc(x.name)+'</b><small>'+esc(x.boss?'특별 · '+(own?(on?'배치 중':'보유 중'):BOSS_NAMES[Number(x.boss[1])-1]):own?(on?'배치 중':'보유 중'):x.price+' P')+'</small>'+(own?'<button class="btn" data-act="house-select" data-item="'+x.id+'">'+(on?'위치·배치':'배치하기')+'</button>':x.boss?'<button class="btn" disabled>보스 클리어 보상</button>':'<button class="btn pri" data-act="house-buy" data-item="'+x.id+'" '+(b<x.price?'disabled':'')+'>구매'+(b<x.price?' · 부족':'')+'</button>')+'</article>';};
 const coord=(x,y)=>String.fromCharCode(65+anchors.indexOf(x))+(anchors.indexOf(y)+1);
 const grid=active&&ground(active)?'<div class="room-placement-grid" aria-label="가구 위치 선택">'+anchors.flatMap(y=>anchors.map(x=>{const here=h.layout[active.id]?.[0]===x&&h.layout[active.id]?.[1]===y,used=Object.entries(h.layout).some(([id,p])=>id!==active.id&&p[0]===x&&p[1]===y);return '<button class="btn" data-act="house-move" data-item="'+active.id+'" data-x="'+x+'" data-y="'+y+'" '+(used||here||(!h.layout[active.id]&&positions>=MAX_FURNITURE)?'disabled':'')+' aria-label="'+coord(x,y)+(here?' 현재 배치':used?' 사용 중':'')+'" aria-pressed="'+here+'">'+coord(x,y)+(here?' ●':'')+'</button>';})).join('')+'</div>':'';
 const rug=active?.slot==='floor'?'<div class="room-placement-grid rug-grid">'+[5,8,11].flatMap(y=>[5,8,11].map(x=>'<button class="btn" data-act="house-rug" data-item="'+active.id+'" data-x="'+x+'" data-y="'+y+'" aria-pressed="'+(h.floorPos[0]===x&&h.floorPos[1]===y)+'">'+(['뒤','중앙','앞'][[5,8,11].indexOf(y)])+' '+(['왼쪽','중앙','오른쪽'][[5,8,11].indexOf(x)])+'</button>')).join('')+'</div>':'';
 const wall=active?.slot==='wall'?'<div class="room-wall-choice">'+['left','right'].map(side=>'<button class="btn" data-act="house-wall" data-item="'+active.id+'" data-side="'+side+'" aria-pressed="'+(h.wallSide===side)+'">'+(side==='left'?'왼쪽 벽':'오른쪽 벽')+'</button>').join('')+'</div>':'';
 const editor=active?'<section class="house-editor"><div class="house-editor-title"><b>'+esc(active.name)+'</b><button class="btn" data-act="house-deselect">닫기</button></div><small>'+(ground(active)?(!h.layout[active.id]&&positions>=MAX_FURNITURE?'가구가 가득 찼습니다. 하나를 보관함에 넣은 뒤 배치하세요.':'빈 자리를 터치하거나 아래 좌표를 선택하세요.'):active.slot==='floor'?'깔개의 위치를 선택하세요.':'장식할 벽을 선택하세요.')+'</small>'+(!ground(active)&&!activeInRoom(active)?'<button class="btn pri" data-act="house-place" data-item="'+active.id+'">이 장식 사용</button>':'')+(ground(active)&&h.layout[active.id]?'<button class="btn" data-act="house-store" data-item="'+active.id+'">보관함으로</button>':'')+grid+rug+wall+'</section>':'';
 const filtered=CATALOG.filter(x=>tab==='owned'?h.owned.includes(x.id):tab==='boss'?!!x.boss:!x.boss&&String(x.era)===tab);
 return '<section class="home-wallet"><b>기예 포인트</b><strong>'+b.toLocaleString('ko-KR')+' P</strong><small>누적 '+h.earned.toLocaleString('ko-KR')+' P · 가구 '+positions+'/'+MAX_FURNITURE+' · 소장 '+h.owned.length+'종</small></section>'+roomMarkup(D,S,active?.id)+editor+
 '<section class="house-residents"><h2 class="sh">입주 캐릭터 <small>'+residents.length+'/'+MAX_RESIDENTS+'</small></h2><div class="house-cast">'+roster.filter(id=>D.cast?.[id]).map(id=>'<button class="btn house-character" data-act="house-resident" data-item="'+id+'" aria-pressed="'+residents.includes(id)+'" '+(!residents.includes(id)&&residents.length>=MAX_RESIDENTS?'disabled':'')+'>'+portrait(id,{cls:'house-head',face:true,mood:3})+'<span>'+esc(D.cast[id].name)+'</span></button>').join('')+'</div></section>'+
 '<section class="house-shop"><h2 class="sh">가구와 장식 <small>'+CATALOG.length+'종</small></h2><div class="house-tabs">'+btn('owned','보관함')+ERAS.map((n,i)=>btn(String(i),esc(n))).join('')+btn('boss','보스 보상')+'</div><div class="house-items">'+(filtered.length?filtered.map(card).join(''):'<p class="tip2">아직 소장한 가구가 없습니다.</p>')+'</div></section><p class="tip2">구매한 가구는 보관하거나 무료로 재배치할 수 있습니다. 특별 장식은 각 시대 보스 첫 격파 시 두 종류를 획득합니다.</p>';
}
