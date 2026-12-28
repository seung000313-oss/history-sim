// 게임 내부 기예 재화. 실물 거래와 무관. 취소/중복 구매에 잔액이 바뀌지 않는다.
export const CATALOG = Object.freeze([
  ['mat','왕골 자리','floor',0,'#bca071'],['rug','꽃무늬 자리','floor',65,'#a64f4b'],['tiles','연꽃무늬 바닥','floor',120,'#6d8d8b'],
  ['window','창호','wall',0,'#e3cda1'],['screen','산수 병풍','wall',80,'#638878'],['wallart','단청 벽 장식','wall',140,'#aa6252'],
  ['table','소반','left',0,'#8c5733'],['chest','나무 반닫이','left',55,'#87513d'],['shelf','책장','left',100,'#ad7340'],
  ['jar','옹기','right',0,'#9b6b4c'],['vase','청자 화병','right',75,'#78a9a0'],['cabinet','자개 장식장','right',130,'#394b55'],
  ['lamp','작은 등잔','center',0,'#f5c66d'],['bonsai','화분','center',45,'#5e8455'],['incense','향로','center',95,'#ad956c'],
].map(([id,name,slot,price,color])=>Object.freeze({id,name,slot,price,color})));
const cap = (v,max=10000000) => Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
const BY = new Map(CATALOG.map(x=>[x.id,x])), DEFAULT = CATALOG.filter(x=>x.price===0);
export function cleanHousing(raw, arts={}) {
  const valid=raw&&typeof raw==='object'&&!Array.isArray(raw)&&raw.v===1;
  const earned = valid?cap(raw.earned):Object.values(arts).reduce((a,v)=>a+Math.floor(cap(v,100)/10),0);
  const ids=new Set(DEFAULT.map(x=>x.id)); let spent=0;
  if(valid&&Array.isArray(raw.owned)) for(const id of raw.owned){const x=BY.get(id);if(!x||ids.has(id)||spent+x.price>earned)continue;ids.add(id);spent+=x.price;}
  const placed=Object.fromEntries(DEFAULT.map(x=>[x.slot,x.id]));
  if(valid&&raw.placed&&typeof raw.placed==='object') for(const [slot,id] of Object.entries(raw.placed)) if(ids.has(id)&&BY.get(id)?.slot===slot)placed[slot]=id;
  return {v:1,earned,owned:[...ids],placed};
}
export const balance = h => Math.max(0,h.earned-h.owned.reduce((n,id)=>n+(BY.get(id)?.price||0),0));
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
export function buy(h,id){const x=BY.get(id);if(!x||h.owned.includes(id)||balance(h)<x.price)return {h,ok:false};return {h:{...h,owned:[...h.owned,id],placed:{...h.placed,[x.slot]:id}},ok:true};}
export function place(h,id){const x=BY.get(id);return !x||!h.owned.includes(id)||h.placed[x.slot]===id?h:{...h,placed:{...h.placed,[x.slot]:id}};}
// 실제 이동 경로에 따라 고을마다 획득 가능한 지점을 만든다.
export function routeCoins(points,start=[46,97]){
 const out=[];points.forEach((p,i)=>{if(!p.every(Number.isFinite))return;for(const t of [0.33,0.67]){const at=start.map((v,j)=>Math.max(7,Math.min(93,v+(p[j]-v)*t))); if(out.some(x=>Math.hypot(x.a-at[0],x.b-at[1])<5))continue;out.push({a:at[0],b:at[1],v:6,n:'엽전',town:i});}});return out;
}
export function nearPath(p,a,b,r=8){const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,u=L?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)):0;return Math.hypot(a[0]+dx*u-p[0],a[1]+dy*u-p[1])<=r;}
