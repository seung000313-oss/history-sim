// 게임 내부 기예 재화. 실물 거래와 무관. 취소/중복 구매에 잔액이 바뀌지 않는다.
import {CATALOG,ITEM as BY} from './housing-catalog.js';
export {CATALOG} from './housing-catalog.js';
const cap = (v,max=10000000) => Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const DEFAULT=CATALOG.filter(x=>x.price===0&&!x.boss);
export const MAX_FURNITURE=12, MAX_RESIDENTS=6;
export const anchors=[2,5,8,11,14];
export const ground=x=>x&&x.slot!=='floor'&&x.slot!=='wall';
export const isAnchor=(x,y)=>anchors.includes(x)&&anchors.includes(y);
const initial={left:[2,14],right:[14,2],center:[8,8]};
const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const validPoint=p=>Array.isArray(p)&&p.length===2&&isAnchor(...p);
const rugPoint=p=>Array.isArray(p)&&p.length===2&&[5,8,11].includes(p[0])&&[5,8,11].includes(p[1]);
export function cleanHousing(raw, arts={}, stars={}, roster=null) {
  const valid=raw&&typeof raw==='object'&&!Array.isArray(raw)&&[1,2].includes(raw.v);
  const earned=valid?cap(raw.earned):Object.values(arts).reduce((a,v)=>a+Math.floor(cap(v,100)/10),0);
  const ids=new Set(DEFAULT.map(x=>x.id));let spent=0;
  if(valid&&Array.isArray(raw.owned))for(const id of raw.owned){const x=BY.get(id);if(!x||x.boss||ids.has(id)||spent+x.price>earned)continue;ids.add(id);spent+=x.price;}
  for(const x of CATALOG)if(x.boss&&stars[x.boss]===1)ids.add(x.id);
  const placed=Object.fromEntries(DEFAULT.map(x=>[x.slot,x.id]));
  if(valid&&raw.placed&&typeof raw.placed==='object')for(const [slot,id] of Object.entries(raw.placed))if(ids.has(id)&&BY.get(id)?.slot===slot)placed[slot]=id;
  const layout={};
  if(valid&&raw.v===2&&raw.layout&&typeof raw.layout==='object'&&!Array.isArray(raw.layout)){
    for(const [id,p] of Object.entries(raw.layout))if(ids.has(id)&&ground(BY.get(id))&&validPoint(p)&&Object.keys(layout).length<MAX_FURNITURE&&!Object.values(layout).some(q=>same(p,q)))layout[id]=[...p];
  }else for(const [slot,p] of Object.entries(initial))layout[placed[slot]]=[...p];
  const residents=valid&&Array.isArray(raw.residents)?[...new Set(raw.residents)].filter(id=>typeof id==='string'&&(!roster||roster.includes(id))).slice(0,MAX_RESIDENTS):null;
  return {v:2,earned,owned:[...ids],placed,layout,residents,floorPos:valid&&rugPoint(raw.floorPos)?[...raw.floorPos]:[8,8],wallSide:valid&&raw.wallSide==='left'?'left':'right'};
}
export const balance=h=>Math.max(0,h.earned-h.owned.reduce((n,id)=>n+(BY.get(id)?.price||0),0));
export function nextFree(h){for(const y of anchors)for(const x of anchors)if(!Object.values(h.layout).some(p=>same(p,[x,y])))return [x,y];return null;}
export function moveFurniture(h,id,x,y){if(!h.owned.includes(id)||!ground(BY.get(id))||!isAnchor(x,y)||(!h.layout[id]&&Object.keys(h.layout).length>=MAX_FURNITURE)||Object.entries(h.layout).some(([k,p])=>k!==id&&same(p,[x,y])))return h;if(same(h.layout[id],[x,y]))return h;return {...h,layout:{...h.layout,[id]:[x,y]}};}
export function storeFurniture(h,id){if(!h.layout[id])return h;const layout={...h.layout};delete layout[id];return {...h,layout};}
export function moveRug(h,x,y){return rugPoint([x,y])&&!same(h.floorPos,[x,y])?{...h,floorPos:[x,y]}:h;}
export function moveWall(h,side){return ['left','right'].includes(side)&&h.wallSide!==side?{...h,wallSide:side}:h;}
export function selectedResidents(h,roster,preferred=[]){return (h.residents===null?[...new Set([...preferred,...roster])].slice(0,4):h.residents).filter(id=>roster.includes(id)).slice(0,MAX_RESIDENTS);}
export function toggleResident(h,id,roster,preferred=[]){if(!roster.includes(id))return h;const old=selectedResidents(h,roster,preferred);if(old.includes(id))return {...h,residents:old.filter(x=>x!==id)};return old.length<MAX_RESIDENTS?{...h,residents:[...old,id]}:h;}
export function bossDrop(h,id,clear){if(!clear)return {h,items:[]};const items=CATALOG.filter(x=>x.boss===id&&!h.owned.includes(x.id));return {h:items.length?{...h,owned:[...h.owned,...items.map(x=>x.id)]}:h,items};}
// 25점 솜씨 중 15점은 실제 정답 행동의 정확도, 나머지는 문제와
// 연결된 조작 보너스. 무관한 장식/오브젝트 터치만으로 채울 수 없다.
export function skillQuality(accuracy, good=0, bad=0, linked=0, extra=0) {
  const g=cap(good,10000), b=cap(bad,10000);
  const precision=g+b ? g/(g+b) : Math.max(0,Math.min(1,Number(accuracy)||0));
  return Math.min(60,Math.round(36*precision+Math.min(24,cap(linked,60)+Math.min(6,cap(extra,60)))));
}
export function mastery(accuracy, skill, hinted=false) { const a=Math.max(0,Math.min(1,Number(accuracy)||0)),s=cap(skill,60);return Math.min(100,Math.round(a*(60+(hinted?0:15)+25*s/60))); }
export function reward(h,score,ok,practice=false,prior=0) {
  if(!ok)return {h,points:0};
  // 파견마다 누적. 연습은 종목 신기록 상승분만 지급(같은 답 반복 방지).
  const points=Math.max(0,practice?Math.floor(cap(score,100)/5)-Math.floor(cap(prior,100)/5):Math.floor(cap(score,100)/5));
  const earned=cap(h.earned+points), actual=earned-h.earned;
  return {h:actual?{...h,earned}:h,points:actual};
}
export function buy(h,id){const x=BY.get(id);if(!x||x.boss||h.owned.includes(id)||balance(h)<x.price)return {h,ok:false};const owned={...h,owned:[...h.owned,id]};return {h:place(owned,id),ok:true};}
export function place(h,id){const x=BY.get(id);if(!x||!h.owned.includes(id))return h;if(!ground(x))return h.placed[x.slot]===id?h:{...h,placed:{...h.placed,[x.slot]:id}};if(h.layout[id])return h;const p=nextFree(h);return p?moveFurniture(h,id,...p):h;}
// 실제 이동 경로에 따라 고을마다 획득 가능한 지점을 만든다.
export function routeCoins(points,start=[46,97]){
 const out=[];points.forEach((p,i)=>{if(!p.every(Number.isFinite))return;for(const t of [0.33,0.67]){const at=start.map((v,j)=>Math.max(7,Math.min(93,v+(p[j]-v)*t))); if(out.some(x=>Math.hypot(x.a-at[0],x.b-at[1])<5))continue;out.push({a:at[0],b:at[1],v:6,n:'엽전',town:i});}});return out;
}
export function nearPath(p,a,b,r=8){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,u=L?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)):0;return Math.hypot(a[0]+dx*u-p[0],a[1]+dy*u-p[1])<=r;}
