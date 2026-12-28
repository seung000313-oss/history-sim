// 놀이 서른 가지의 출제와 채점. 항목과 시드 하나로 문제를 만들고, 화면이 돌려준 결과를 0~1점으로 매긴다
import { rng } from './rng.js';
import { norm, chosung, clue, pipes, cross, letterGrid, lineOf } from './puzzles.js';
const EVENT = ['고대사건', '고려사건', '조선사건', '조선전쟁', '개항사건', '조약', '사절단', '항일사건', '독립전투', '현대사건', '남북합의'], KING = ['고구려왕', '백제왕', '신라왕', '발해왕', '고려왕', '조선왕'];
const VAGUE = /\d{3,4}년|뒤에|뒷날|나중|이후|유산|계기|원인|배경|구실|발단|영향|이어져|바탕|옛 이름|발견/; // 다른 때를 가리킬 수 있는 단서는 순서 놀이에 쓰지 않는다
const last = (w) => (w.replace(/[^가-힣0-9A-Za-z]+$/, '').at(-1)?.charCodeAt(0) ?? 0) - 0xac00, tail = (w) => { const c = last(w); return c >= 0 && c < 11172 ? c % 28 : 0; };
export const josa = (w, a, b) => w + (tail(w) && !(a === '으로' && tail(w) === 8) ? a : b);
export const ERA = ['', '선사·고대', '고려', '조선', '개항기', '일제 강점기', '현대'];
const era = (q) => Number(q.z[0]), noun = (bank, q) => bank.groups[q.g][0], kind = (bank, q) => bank.groups[q.g][1];
const clash = (a, b) => a.id === b.id || a.n === b.n || !!a.not?.includes(b.id) || !!b.not?.includes(a.id);
export function index(raw, shelf = null) { // 찾기 쉽게 정리한다. shelf가 있으면 항목이 정답이었던 기출도 붙인다
  const byId = new Map(raw.items.map((q) => [q.id, q])), byZone = new Map(); for (const q of raw.items) byZone.set(q.z, [...(byZone.get(q.z) ?? []), q]);
  const past = new Map(); for (const [id, l] of Object.entries(shelf?.pair ?? {})) { const v = l.flatMap(([e, n]) => { const r = shelf.byId.get(e); return byId.has(id) && r?.q.get(n)?.a?.length ? [{ r, n }] : []; }); if (v.length) past.set(id, v); }
  return { ...raw, byId, byZone, past, fit: new Map() };
}
// 실제 기출에 함께 등장한 이름을 우선할 뿐, 기출 정답·선지 문장을 복제하지 않는다.
const ERA_PREFIX = /^(선사·?고대|고조선|고구려|백제|신라|통일신라|발해|고려|조선|대한제국|개항기|일제강점기|현대)/;
function family(bank, q) {
  if (KING.includes(q.g)) return '왕';
  if (/사건$|전쟁$|전투$/.test(q.g)) return '사건·전쟁';
  return (String(noun(bank,q) || q.g).replace(/\s+/g,'').replace(ERA_PREFIX,'') || q.g);
}
const sameType = (bank, a, b) => a.g === b.g || (noun(bank,a) === noun(bank,b)) || (kind(bank,a) === kind(bank,b) && family(bank,a) === family(bank,b));
const gap = (a,b) => Math.abs(era(a)-era(b));
const pastNames = new WeakMap();
function pastAffinity(bank, q, o) {
  let cache = pastNames.get(bank); if (!cache) pastNames.set(bank, cache = new Map());
  let rows = cache.get(q.id); if (!rows) {
    rows = [];
    for (const {r,n} of bank.past?.get(q.id) ?? []) {
      const p = r.q?.get(n); if (p?.a?.length && !p.all && Array.isArray(p.c)) rows.push(...p.c.filter(t=>typeof t==='string').map(norm));
    }
    cache.set(q.id, rows);
  }
  const name=norm(o.n); return name.length>=2 ? rows.filter(t=>t.includes(name)).length : 0;
}
function legacyRivals(bank, q, r, n, ok) { // 가까운 갈래의 다른 항목부터 고른다. 서로 헷갈려 정답이 둘이 되는 짝은 빼 둔다
  const tiers = [(o) => o.g === q.g && era(o) === era(q), (o) => o.g === q.g, (o) => noun(bank, o) === noun(bank, q) && era(o) === era(q), (o) => noun(bank, o) === noun(bank, q), (o) => kind(bank, o) === kind(bank, q) && era(o) === era(q), (o) => kind(bank, o) === kind(bank, q)], out = [];
  for (const t of tiers) for (const o of r.shuffle(bank.items.filter((v) => t(v) && ok(v)))) { if (out.length >= n) return out; if (!clash(o, q) && !out.some((v) => clash(v, o))) out.push(o); }
  return out.length >= n ? out : null;
}
function rivals(bank,q,r,n,ok=()=>true,strict=false) {
  if(r.legacy)return legacyRivals(bank,q,r,n,ok);
  // 같은 종류, 가장 가까운 시대와 기출 관련 항목을 우선한다. 부정형만 후보 부족 시 내지 않는다.
  const rank=o=>[gap(q,o),o.g===q.g?0:noun(bank,o)===noun(bank,q)?1:2,-pastAffinity(bank,q,o),q.z===o.z?0:1,Number.isFinite(q.y)&&Number.isFinite(o.y)?Math.abs(q.y-o.y):1e6];
  const order=(a,b)=>{const x=rank(a),y=rank(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0;};
  const out=[];
  for(const o of r.shuffle(bank.items.filter(o=>ok(o)&&sameType(bank,q,o)&&gap(q,o)<=1&&!clash(q,o))).sort(order)){
    if(out.some(v=>clash(v,o)))continue;out.push(o);if(out.length===n)return out;
  }
  return strict?null:legacyRivals(bank,q,r,n,ok);
}
const peer = (q) => (o) => era(o) === era(q); // 묻는 항목은 모두 이번 시대의 것이다. 다른 시대의 항목은 틀린 보기로만 나온다
function crowd(bank, q, r, n, m) { const a = rivals(bank, q, r, n, (o) => tag(o) && peer(q)(o)), b = a && rivals(bank, q, r, m, (o) => tag(o) && a.every((v) => !clash(v, o))); return b && [[q, ...a], [...a, ...b]]; } // [물을 항목, 섞을 항목]
const isWord = (lo, hi) => (q) => /^[가-힣 ]+$/.test(q.n) && norm(q.n).length >= lo && norm(q.n).length <= hi, tag = (q) => q.n.length <= 11;
const nm = (o, ok) => ({ t: o.n, who: o.id, ok }), cl = (o, r, ok) => ({ t: r.pick(o.c), who: o.id, ok }), own = (q, r, n) => r.shuffle(q.c).slice(0, n).map((t) => ({ t, who: q.id, ok: true }));
const sheet = (q, r, n = 2) => r.shuffle(q.c).slice(0, n); // 답이 이름일 때 보여 주는 단서
function names(bank, q, r, n, lines = 2) { const w = tag(q) && rivals(bank, q, r, n - 1, tag); return w && { ask: `어떤 ${noun(bank, q)}의 설명입니까?`, lines: sheet(q, r, lines), opts: r.shuffle([nm(q, true), ...w.map((o) => nm(o, false))]) }; }
const clueForm=t=>/[다함됨였음임][.!?…]?\s*$/.test(t)?'서술':'구절';
function sorted(bank,q,r,good,bad,strict=false) {
  const fallback=()=>{const w=legacyRivals(bank,q,r,bad,()=>true);return w&&r.shuffle([...own(q,r,good),...w.map(o=>cl(o,r,false))]);};
  if(r.legacy)return fallback();
  const ans=own(q,r,good);if(ans.length!==good||new Set(ans.map(o=>norm(o.t))).size!==good)return null;
  const used=new Set(q.c.map(norm)), form=ans.map(o=>clueForm(o.t)), common=form.filter(f=>f==='서술').length>good/2?'서술':'구절';
  // 사실의 서술 형식까지 맞추고, 정답 단서와 똑같은 문장은 오답으로 쓰지 않는다.
  const choices=o=>o.c.filter(t=>!used.has(norm(t))&&clueForm(t)===common);
  const w=rivals(bank,q,r,bad,o=>choices(o).length>0,true);
  if(!w)return strict?null:fallback();
  const wrong=[];for(const o of w){const pool=choices(o);if(!pool.length)return strict?null:fallback();const t=r.pick(pool);used.add(norm(t));wrong.push({t,who:o.id,ok:false});}
  return r.shuffle([...ans,...wrong]);
}
const yearOf = (q) => { if (q.y === null || !(EVENT.includes(q.g) || KING.includes(q.g))) return null; const y = Math.floor(q.y); return y > 0 && String(q.t ?? '').match(/\d{2,4}/)?.[0] === String(y) ? y : null; }; // 때 글의 첫 연도와 맞는 항목만 해를 묻는다
const yearName = (q) => (KING.includes(q.g) ? `${q.n} 즉위` : q.n), dated = (q) => q.c.filter((c) => !VAGUE.test(c));
function timed(bank, q, r, lv, n) { // 때가 다른 항목 n개를 이른 것부터. q가 꼭 들어간다
  const king = KING.includes(q.g); if (q.y === null || !(king || EVENT.includes(q.g)) || !tag(q)) return null; const gap = lv > 3 ? 1 : 3, out = [q];
  for (const o of r.shuffle(bank.items.filter((v) => v.y !== null && tag(v) && era(v) === era(q) && (king ? v.g === q.g : EVENT.includes(v.g))))) if (out.length < n && out.every((v) => !clash(v, o) && Math.abs(Math.floor(v.y) - Math.floor(o.y)) >= gap)) out.push(o);
  return out.length === n ? out.sort((a, b) => a.y - b.y) : null;
}
const clip = (v) => Math.max(0, Math.min(1, v)), tried = (a, n) => Math.max(1, Math.min(n, Number(a?.tries) || 1)), one = (x, a) => (x.opts[a]?.ok ? 1 : 0), marks = (miss) => [1, 0.7, 0.35][miss] ?? 0, set = (a) => new Set(Array.isArray(a) ? a.map(Number) : []);
const word = (lo, hi, more) => (bank, q, r, lv) => (isWord(lo, hi)(q) ? { ask: `어떤 ${noun(bank, q)}의 이름입니까?`, lines: sheet(q, r, 2), key: norm(q.n), ...more(bank, q, r, lv) } : null);

// 지역 표기가 띄어쓰기·괄호·슬래시로 달라도 단서에 드러나지 않도록 한다.
function mapAliases(bank,q) {
  const label=String(q.map[2]||''),parts=label.split(/[()（）/·,ㆍ]/).map(t=>t.trim()).filter(Boolean);
  if(noun(bank,q)==='지역')parts.push(q.n);
  const aliases=new Set([label,...parts].map(norm).filter(t=>t.length>=2));
  for(const t of [...aliases])if(t.length>=3&&/[시군구부도]$/.test(t))aliases.add(t.slice(0,-1));
  return [...aliases].sort((a,b)=>b.length-a.length);
}
function mapClues(bank,q,r){
  const aliases=mapAliases(bank,q),safe=t=>!aliases.some(name=>norm(t).includes(name)),raw=q.c.filter(t=>typeof t==='string'&&t.trim());
  const good=r.shuffle(raw.filter(safe));
  if(!good.length && noun(bank,q)!=='지역'&&safe(q.n)&&norm(q.n).length>=3)good.push(q.n+' 관련 기록');
  if(good.length<2){
    for(const t of r.shuffle(raw.filter(t=>!safe(t)))){
      let line=t;
      for(const name of aliases){
        const pattern=[...name].join('[\\s·ㆍ-]*');
        line=line.replace(new RegExp(pattern,'gu'),'[이 고을]');
      }
      if(safe(line)&&norm(line.replaceAll('[이 고을]','')).length>=7&&!good.includes(line))good.push(line);
      if(good.length>=2)break;
    }
  }
  return good.slice(0,2);
}
function mapPins(bank,q,r){
  const pins=[q],far=(a,b)=>Math.abs(a.map[0]-b.map[0])>0.62||Math.abs(a.map[1]-b.map[1])>1.6;
  if(r.legacy){for(const o of r.shuffle(bank.items.filter(v=>v.map)))if(pins.length<5&&pins.every(p=>far(p,o)&&p.map[2]!==o.map[2]))pins.push(o);}
  else {
    const dist=o=>Math.hypot(q.map[0]-o.map[0],q.map[1]-o.map[1]);
    const candidates=r.shuffle(bank.items.filter(v=>v.map)).sort((a,b)=>gap(q,a)-gap(q,b)||pastAffinity(bank,q,b)-pastAffinity(bank,q,a)||dist(a)-dist(b));
    for(const o of candidates)if(pins.length<5&&pins.every(p=>far(p,o)&&!mapAliases(bank,p).some(a=>mapAliases(bank,o).includes(a))))pins.push(o);
  }
  return pins.length===5?pins.sort((a,b)=>b.map[0]-a.map[0]):null;
}
export const GAMES = {
  climb: { sec: 10, make(bank, q, r) { const w = rivals(bank, q, r, 3); return w && { ask: `${q.n}에 맞는 돌을 밟고 오르십시오.`, steps: own(q, r, 3).map((o, i) => ({ cue: `${i + 1}층`, opts: r.shuffle([o, cl(w[i], r, false)]) })) }; }, grade: (x, a) => [1, 0.5, 0][x.steps.filter((s, i) => !s.opts[a?.[i]]?.ok).length] ?? 0 },
  crane: { sec: 28, make: (bank, q, r) => names(bank, q, r, 4), grade: one },
  arrow: { sec: 30, make: (bank, q, r) => names(bank, q, r, 5), grade: one },
  gate: { sec: 9, make(bank, q, r) { const l = tag(q) && crowd(bank, q, r, 2, 3); if (!l) return null; const all = [q, ...l[1]]; return { ask: '설명에 맞는 문으로 달리십시오.', steps: r.shuffle(l[0].map((o) => ({ cue: r.pick(o.c), opts: r.shuffle([nm(o, true), ...r.shuffle(all.filter((v) => v !== o)).slice(0, 2).map((v) => nm(v, false))]) }))) }; }, grade: (x, a) => [1, 0.65, 0.2][x.steps.filter((s, i) => !s.opts[a?.[i]]?.ok).length] ?? 0 },
  catch: { sec: 0, make(bank, q, r) { const l = sorted(bank, q, r, 3, 4); return l && { ask: `${q.n}의 기와만 받으십시오.`, items: l.map((o, i) => ({ ...o, lane: r.int(3), at: i * 2.6 })), fall: 5.2 }; }, grade: (x, a) => { const h = set(a); return marks(x.items.filter((o, i) => h.has(i) !== o.ok).length); } },
  belt: { sec: 7, make(bank, q, r) { const l = sorted(bank, q, r, 3, 3); return l && { ask: `${q.n}의 짐만 배에 실으십시오.`, items: l }; }, grade: (x, a) => marks(x.items.filter((o, i) => a?.[i] !== o.ok).length) },
  fire: { sec: 0, make(bank, q, r) { const l = sorted(bank, q, r, 3, 3, true), lane = r.shuffle([0, 1, 2]); return l && { ask: `${q.n}의 이야기가 아닌 불씨만 끄십시오.`, items: l.map((o, i) => ({ ...o, lane: lane[i % 3], at: i * 2.1 })), rise: 9 }; }, grade: (x, a) => { const h = set(a); return marks(x.items.filter((o, i) => h.has(i) === o.ok).length); } },
  patrol: { sec: 55, make(bank, q, r) { // 순라를 돌며 맞는 문서만 줍는다
    const l = sorted(bank, q, r, 3, 3); if (!l) return null; const cells = r.shuffle(Array.from({ length: 48 }, (_, i) => [i % 8, Math.floor(i / 8)]).filter(([x, y]) => !(x < 2 && y > 3) && x % 2 === 1)), at = [];
    for (const c of cells) if (at.length < 6 && at.every((o) => Math.abs(o[0] - c[0]) + Math.abs(o[1] - c[1]) >= 3)) at.push(c); for (const c of cells) if (at.length < 6 && !at.includes(c)) at.push(c);
    return { ask: `${q.n}의 문서만 주워 오십시오.`, items: l.map((o, i) => ({ ...o, x: at[i][0], y: at[i][1] })), carts: [r.int(3), 3 + r.int(3)] }; }, grade: (x, a) => { const h = set(a); return marks(x.items.filter((o, i) => h.has(i) !== o.ok).length); } },
  stone: { sec: 40, make(bank, q, r, lv) { const l = timed(bank, q, r, lv, 4); return l && { ask: KING.includes(q.g) ? '먼저 즉위한 왕부터 밟고 건너십시오.' : '먼저 일어난 일부터 밟고 건너십시오.', items: r.shuffle(l.map((o, i) => ({ t: o.n, who: o.id, i }))) }; }, grade: (x, a) => { let at = 0, miss = 0; for (const k of Array.isArray(a) ? a : []) { if (x.items[k]?.i === at) at++; else miss++; } return at === 4 ? [1, 0.7, 0.4, 0.1][miss] ?? 0 : 0; } },
  wire: { sec: 50, make(bank, q, r) { const w = tag(q) && rivals(bank, q, r, 3, (o) => tag(o) && peer(q)(o)), l = w && r.shuffle([q, ...w]); return l && { ask: '이름과 설명을 줄로 이으십시오.', left: l.map((o) => o.n), right: r.shuffle(l.map((o, i) => ({ ...cl(o, r, true), i }))) }; }, grade: (x, a) => [1, 0, 0.4][x.left.filter((_, i) => x.right[a?.[i]]?.i !== i).length] ?? 0 },
  letters: { sec: 45, make: word(3, 8, (bank, q, r) => { const key = norm(q.n), l = [...new Set((rivals(bank, q, r, 6, isWord(2, 8)) ?? []).flatMap((o) => [...norm(o.n)]))].filter((c) => !key.includes(c)); return { tiles: r.shuffle([...key, ...r.shuffle(l).slice(0, key.length > 5 ? 3 : 4)]) }; }), grade: (x, a) => (norm(a ?? '') === x.key ? 1 : 0) },
  radio: { sec: 50, make: word(2, 9, (bank, q) => ({ cho: chosung(q.n) })), grade: (x, a) => (norm(a ?? '') === x.key ? 1 : 0) },
  flash: { sec: 32, make(bank, q, r) { const l = sorted(bank, q, r, 4, 1, true); return l && { ask: `${q.n}의 이야기가 아닌 쪽지 하나를 찾으십시오.`, items: l }; }, grade: (x, a) => (x.items[a] && !x.items[a].ok ? 1 : 0) },
  recall: { sec: 20, make(bank, q, r) { const w = tag(q) && rivals(bank, q, r, 3, tag); if (!w) return null; const show = r.shuffle([q, ...w]).map((o) => nm(o, o === q)); return { ask: '네 명패를 외우고, 사라진 명패의 설명을 고르십시오.', show, hole: show.findIndex((o) => o.ok), look: 6, opts: r.shuffle([cl(q, r, true), ...w.slice(0, 2).map((o) => cl(o, r, false))]) }; }, grade: one },
  gauge: { sec: 26, make(bank, q, r) { const y = yearOf(q), l = y && r.shuffle(bank.items.filter((o) => yearOf(o) && Math.abs(yearOf(o) - y) >= 4)).sort((a, b) => Math.abs(yearOf(a) - y) - Math.abs(yearOf(b) - y)).slice(0, 14), ys = [y]; if (!l) return null; for (const o of r.shuffle(l)) if (ys.length < 5 && ys.every((v) => Math.abs(v - yearOf(o)) >= 4)) ys.push(yearOf(o)); return ys.length === 5 && { ask: `${yearName(q)}: 몇 년입니까?`, opts: ys.sort((a, b) => a - b).map((v) => ({ t: `${v}년`, ok: v === y })) }; }, grade: one },
  safe: { sec: 0, make(bank, q, r) { const w = tag(q) && crowd(bank, q, r, 2, 3); if (!w) return null; const all = [q, ...w[1]]; return { ask: '다이얼마다 맞는 이름을 맞춰 서고를 여십시오.', tries: 3, dials: r.shuffle(w[0]).map((o) => ({ cue: r.pick(o.c), opts: r.shuffle([nm(o, true), ...r.shuffle(all.filter((v) => v !== o)).slice(0, 3).map((v) => nm(v, false))]) })) }; }, grade: (x, a) => (x.dials.every((d, i) => d.opts[a?.v?.[i]]?.ok) ? [1, 0.8, 0.6][tried(a, 3) - 1] : 0) },
  pipe: { sec: 0, make(bank, q, r) { const x = names(bank, q, r, 4); return x && { ...x, ...pipes(4, r) }; }, grade: one },
  cipher: { sec: 0, make: word(2, 6, () => ({ tries: 5 })), grade: (x, a) => (norm(a?.v ?? '') === x.key ? [1, 1, 0.9, 0.8, 0.7][tried(a, 5) - 1] : 0) },
  cross: { sec: 0, make(bank, q, r) { const x = isWord(2, 6)(q) && cross(bank, q, r, clash); return x && { ask: '설명을 읽고 이름을 채우십시오.', ...x }; }, grade: (x, a) => { const n = x.words.filter((w, i) => norm(a?.[i] ?? '') === w.key).length / x.words.length; return n === 1 ? 1 : n * 0.8; } },
  slot: { sec: 40, make(bank, q, r, lv) { const l = timed(bank, q, r, lv, 5); if (!l) return null; const at = l.indexOf(q), m = l.filter((o) => o !== q); return { ask: `${yearName(q)}: 연표의 어디에 들어갑니까?`, marks: m.map((o) => ({ t: yearName(o), who: o.id, y: lv < 4 && yearOf(o) ? `${yearOf(o)}년` : '' })), opts: Array.from({ length: 5 }, (_, i) => ({ t: i === 0 ? `${m[0].n} 앞` : i === 4 ? `${m[3].n} 뒤` : `${m[i - 1].n} 다음`, ok: i === at })) }; }, grade: (x, a) => (x.opts[a]?.ok ? 1 : Math.abs(a - x.opts.findIndex((o) => o.ok)) === 1 ? 0.3 : 0) },
  tower: { sec: 0, make(bank, q, r, lv) { const l = timed(bank, q, r, lv, 4); if (!l || l.some((o) => !dated(o).length)) return null; let items; do items = r.shuffle(l.map((o, i) => ({ t: r.pick(KING.includes(o.g) ? o.c : dated(o)), who: o.id, i }))); while (items.every((o, k) => o.i === k) || items.every((o, k) => o.i === 3 - k)); return { ask: '이른 때가 아래로 가도록 탑을 다시 쌓으십시오.', items, tries: 2 }; }, grade: (x, a) => (a?.v?.length === 4 && a.v.every((k, i) => x.items[k]?.i === i) ? [1, 0.75][tried(a, 2) - 1] : 0) },
  map: { sec: 32, make(bank,q,r) {
    if(!q.map)return null;
    const pins=mapPins(bank,q,r);if(!pins)return null;
    const lines=mapClues(bank,q,r);
    // 이전 저장 선택지 순서를 유지하면서 발문은 안전하게 수정한다.
    if(!lines.length&&!r.legacy)return null;
    return {ask:'설명을 읽고 해당 지역으로 가십시오.',lines:lines.length?lines:['관련 역사 기록과 지도에서 위치를 판단하십시오.'],opts:pins.map(o=>({t:o.map[2],who:o.id,ok:o===q,at:o.map.slice(0,2)}))};
  },grade:one},
  dig: { sec: 45, make(bank, q, r) { const w = q.art && r.shuffle(bank.items.filter((o) => o.art && !clash(o, q))).slice(0, 3); return w && { ask: '흙을 걷어 내고 유물의 이름을 고르십시오.', art: q.art, opts: r.shuffle([nm(q, true), ...w.map((o) => nm(o, false))]) }; }, grade: one },
  flip: { sec: 0, make(bank, q, r) { const w = tag(q) && rivals(bank, q, r, 3, (o) => tag(o) && peer(q)(o)); return w && { ask: '이름과 설명이 짝이 되게 카드를 뒤집으십시오.', look: 9, cards: r.shuffle([q, ...w].flatMap((o, i) => [{ ...nm(o, true), i, k: 'n' }, { ...cl(o, r, true), i, k: 'c' }])) }; }, grade: (x, a) => { const l = Array.isArray(a) ? a : [], ok = ([i, j]) => i !== j && x.cards[i]?.i === x.cards[j]?.i; return new Set(l.filter(ok).map(([i]) => x.cards[i].i)).size === 4 ? [1, 0.9, 0.65, 0.3][l.filter((v) => !ok(v)).length] ?? 0 : 0; } },
  scale: { sec: 0, make(bank, q, r) { const w = tag(q) && rivals(bank, q, r, 1, (o) => tag(o) && peer(q)(o))?.[0]; return w && { ask: '설명을 주인의 접시에 올려 저울을 맞추십시오.', pans: [q.n, w.n], items: r.shuffle([...own(q, r, 3).map((o) => ({ ...o, i: 0 })), ...own(w, r, 3).map((o) => ({ ...o, i: 1 }))]) }; }, grade: (x, a) => marks(x.items.filter((o, i) => a?.[i] !== o.i).length) },
  pot: { sec: 0, make(bank, q, r) { const l = sorted(bank, q, r, 3, 4); return l && { ask: `${q.n}의 조각 세 개로 항아리를 맞추십시오.`, items: l, tries: 2 }; }, grade: (x, a) => { const h = set(a?.v), n = x.items.filter((o, i) => o.ok && h.has(i)).length; return h.size === 3 && n === 3 ? [1, 0.75][tried(a, 2) - 1] : 0; } },
  search: { sec: 0, make(bank, q, r, lv) { const W = lv > 3 ? 6 : 5, w = isWord(2, W)(q) && rivals(bank, q, r, 3, isWord(2, W)), key = norm(q.n), g = w && letterGrid(key, w.map((o) => norm(o.n)), r, W); return g && { ask: `어떤 ${noun(bank, q)}의 이름입니까? 글자판에서 찾아 그으십시오.`, lines: sheet(q, r, 2), key, W, grid: g, tries: 3 }; }, grade: (x, a) => { const t = lineOf(x.W, a?.v?.[0], a?.v?.[1]).map((i) => x.grid[i]).join(''); return t === x.key || [...t].reverse().join('') === x.key ? [1, 0.75, 0.4][tried(a, 3) - 1] : 0; } },
  year: { sec: 0, make(bank, q, r) { const y = yearOf(q); if (!y) return null; const lo = Math.max(1, Math.min(1925, y - 10 - r.int(81))); return { ask: `${yearName(q)}: 몇 년입니까?`, lo, hi: lo + 100, key: y, tries: 5 }; }, grade: (x, a) => (Number(a?.v) === x.key ? [1, 1, 0.8, 0.6, 0.4][tried(a, 5) - 1] : 0) },
  twenty: { sec: 0, make(bank, q, r) { const x = names(bank, q, r, 6); return x && { ...x, ask: `어떤 ${noun(bank, q)}입니까? 힌트를 적게 볼수록 점수가 높습니다.`, lines: undefined, clues: r.shuffle(q.c).slice(0, 4) }; }, grade: (x, a) => (x.opts[a?.k]?.ok ? clip(1 - 0.12 * ((Number(a.open) || 1) - 1) - 0.45 * (Number(a.miss) || 0)) : 0) },
  guest: { sec: 26, make(bank,q,r) {
    if(r.legacy){const e = era(q), from = [0, 3, 4, 1, 2, 3, 2][e], ok = (o) => !['지역', '세시 풍속'].includes(noun(bank, o)) && !/^6-[456]/.test(o.z) && tag(o); if (!ok(q)) return null; const l = [q], add = (n, t) => { for (const o of r.shuffle(bank.items.filter((v) => ok(v) && era(v) === t && kind(bank, v) === kind(bank, q)))) if (l.length < n && !l.some((v) => clash(v, o))) l.push(o); }; add(4, e); if (l.length < 4) return null; add(5, from); return l.length === 5 && { era: e, from, ask: `${ERA[e]} 잔치에 다른 시대의 이름표를 단 손님 하나가 있습니다.`, opts: r.shuffle(l.map((o, i) => nm(o, i === 4))) };}
    const e=era(q),ok=o=>!['지역','세시 풍속'].includes(noun(bank,o))&&!/^6-[456]/.test(o.z)&&tag(o);
    if(!ok(q))return null;
    // 주제 종류를 맞춘 채 바로 전·후 시대만 낸다. 다른 시대 하나라는 규칙은 유지한다.
    const w=rivals(bank,q,r,3,o=>ok(o)&&era(o)===e,true);if(!w)return null;
    const cohort=[q,...w],foil=rivals(bank,q,r,1,o=>ok(o)&&gap(q,o)===1&&cohort.every(v=>!clash(v,o)),true)?.[0];
    return foil?{era:e,from:era(foil),ask:ERA[e]+'와 관계가 없는 같은 종류의 이름표를 하나 고르십시오.',opts:r.shuffle([...cohort.map(o=>nm(o,false)),nm(foil,true)])}:null;
  },grade:one},

};
export const IDS = Object.keys(GAMES);
const FORMAT2=0xc0000000;
export const newRoundSeed=r=>FORMAT2+Math.floor(r.next()*(0x40000000-16));
function buildRound(bank,game,id,seed,lv,legacy){
  const q=bank.byId.get(id);if(!q||!Object.hasOwn(GAMES,game)||!Number.isInteger(seed))return null;
  const r=rng(seed);r.legacy=legacy;const x=GAMES[game].make(bank,q,r,lv);return x?{game,id,sec:GAMES[game].sec,...x}:null;
}
export function makeRound(bank,game,id,seed,lv=1){return buildRound(bank,game,id,seed,lv,false);}
export function makeStoredRound(bank,game,id,seed,lv=1){return buildRound(bank,game,id,seed,lv,seed<FORMAT2);}
export function fits(bank, game, lv, q) { // 이 항목으로 이 놀이를 만들 수 있는지. 한 번 센 것은 기억한다
  const k = `${game}:${lv}:${q.id}`; if (!bank.fit.has(k)) bank.fit.set(k, [3, 71, 905].every((s) => makeRound(bank, game, q.id, s, lv))); return bank.fit.get(k);
}
export const grade = (x, a) => { try { return clip(GAMES[x.game].grade(x, a) || 0); } catch { return 0; } };
const all = (x) => [x.opts, x.items, x.show, x.right, x.marks, x.cards, x.words, ...(x.steps ?? []).map((s) => s.opts), ...(x.dials ?? []).map((d) => d.opts)].flatMap((l) => l ?? []);
export function others(bank, x) { // 함께 나온 다른 항목과 그 항목의 단서. 판정에서 누구의 이야기였는지 알려 준다
  const out = new Map(); for (const o of all(x)) if (o.who && o.who !== x.id && !out.has(o.who)) { const q = bank.byId.get(o.who), t = o.cue ?? o.t; out.set(o.who, { q, t: q.c.includes(t) ? t : [...(x.steps ?? []), ...(x.dials ?? [])].map((s) => s.cue).find((c) => q.c.includes(c)) ?? x.right?.find((v) => v.who === o.who)?.t ?? q.c[0] }); } return [...out.values()].sort((a, b) => (x.from ? (Number(b.q.z[0]) === x.from) - (Number(a.q.z[0]) === x.from) : 0));
}
const veil = (y) => `${Math.floor(y / 10)}◯년`, right = (x) => x.opts.find((o) => o.ok), firstOf = (x) => x.items.find((o) => o.i === 0).t;
export function hintOf(bank, x) { // 귀띔. 답을 다 보여 주지 않는다
  const q = bank.byId.get(x.id), good = (l) => `맞는 것 하나: ${l.find((o) => o.ok).t}`;
  switch (x.game) {
    case 'climb': return `첫 문제의 답은 ${x.steps[0].opts.findIndex((o) => o.ok) + 1}번째 돌`; case 'gate': return x.steps.map((s) => chosung(right(s).t)).join(', '); case 'safe': return x.dials.map((s) => chosung(right(s).t)).join(', ');
    case 'catch': case 'belt': case 'fire': case 'patrol': case 'pot': return good(x.items); case 'flash': return `섞인 쪽지의 주인은 ${chosung(bank.byId.get(x.items.find((o) => !o.ok).who).n)}`;
    case 'wire': return `${x.left[0]}: ${x.right.find((o) => o.i === 0).t}`; case 'flip': return `${q.n}: ${x.cards.find((o) => o.who === x.id && o.k === 'c').t}`; case 'recall': return `사라진 명패의 첫소리 ${chosung(q.n)}`;
    case 'stone': case 'tower': return `가장 이른 것: ${firstOf(x)}`; case 'gauge': case 'year': return veil(yearOf(q)); case 'slot': return q.t || ERA[era(q)]; case 'guest': return `다른 시대: ${ERA[x.from]}`; case 'map': return `첫소리 ${chosung(q.map[2])}`;
    case 'cross': return x.words.map((w) => chosung(w.key)).join(', '); case 'scale': return `${x.pans[0]}: ${x.items.find((o) => o.i === 0).t}`; case 'radio': return `첫 글자 ${x.key[0]}`; default: return `첫소리 ${chosung(q.n)}`;
  }
}
export function cutOf(bank, x) { // 소거. 답이 아닌 것을 짚거나 답의 일부를 연다
  const no = (l, n) => `답이 아님: ${l.filter((o) => !o.ok).slice(0, n).map((o) => o.t).join(', ')}`;
  switch (x.game) {
    case 'climb': case 'gate': return `첫 답: ${right(x.steps[0]).t}`; case 'safe': return `첫 다이얼: ${right(x.dials[0]).t}`; case 'flash': return `진짜 쪽지: ${x.items.filter((o) => o.ok).slice(0, 2).map((o) => o.t).join(', ')}`;
    case 'wire': { const i = x.left.length - 1; return `${x.left[i]}: ${x.right.find((o) => o.i === i).t}`; } case 'flip': { const o = x.cards.find((v) => v.who !== x.id && v.k === 'n'); return `${o.t}: ${x.cards.find((v) => v.i === o.i && v.k === 'c').t}`; }
    case 'stone': case 'tower': return `가장 늦은 것: ${x.items.find((o) => o.i === 3).t}`; case 'year': return `${x.key - (x.key % 5)}년~${x.key - (x.key % 5) + 4}년 사이`; case 'scale': return `${x.pans[1]}: ${x.items.find((o) => o.i === 1).t}`;
    case 'cross': return `1번: ${x.words[0].key}`; case 'letters': case 'radio': case 'cipher': case 'search': return `첫 글자 ${x.key[0]}, 끝 글자 ${x.key.at(-1)}`; default: return no(x.opts ?? x.items, 2);
  }
}
export function twinOf(bank, x) { // 대조. 헷갈리는 항목이 누구 이야기인지 짚는다. 섞인 항목이 없는 놀이에서는 답의 단서를 하나 더 준다
  const l = others(bank, x).slice(0, ['wire', 'flip', 'safe', 'climb', 'gate'].includes(x.game) ? 1 : 2), q = bank.byId.get(x.id); if (l.length) return l.map((o) => `${o.q.n}: ${o.t}`).join('\n');
  const seen = [x.ask, ...(x.lines ?? [])].join(' '), more = q.c.filter((t) => !seen.includes(t) && !/\d{3,4}년/.test(t) && !t.includes(q.n)); return `단서 하나 더: ${more[0] ?? ERA[era(q)]}`;
}
export { norm, clue };
