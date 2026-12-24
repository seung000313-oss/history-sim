// 한능검 문항 유형. 항목과 시드 하나로 발문, 자료, 다섯 선지를 만든다
import { rng } from './rng.js';
export const IDS = ['fact', 'saryo', 'name', 'bogi', 'relic', 'order', 'when', 'between', 'map'];
export const PTS = { name: 1, relic: 1, fact: 2, map: 2, saryo: 2, order: 2, bogi: 3, when: 3, between: 3 }; // 배점
const EVENT = ['고대사건', '고려사건', '조선사건', '조선전쟁', '개항사건', '조약', '사절단', '항일사건', '독립전투', '현대사건', '남북합의'], REIGN = ['고구려왕', '백제왕', '신라왕', '발해왕', '고려왕', '조선왕', '정부', '식민정책', '풍속'];
const VAGUE = /\d{3,4}년|뒤에|뒷날|나중|이후|유산|계기|원인|배경|구실|발단|영향|이어져|바탕|옛 이름|발견/; // 다른 때를 가리킬 수 있는 단서는 시기 문제에 쓰지 않는다
const last = (w) => (w.replace(/[^가-힣0-9A-Za-z]+$/, '').at(-1)?.charCodeAt(0) ?? 0) - 0xac00, tail = (w) => { const c = last(w); return c >= 0 && c < 11172 ? c % 28 : 0; };
export const josa = (w, a, b) => w + (tail(w) && !(a === '으로' && tail(w) === 8) ? a : b);
const era = (q) => Number(q.z[0]), noun = (bank, q) => bank.groups[q.g][0], kind = (bank, q) => bank.groups[q.g][1];
const clash = (a, b) => a.id === b.id || a.n === b.n || !!a.not?.includes(b.id) || !!b.not?.includes(a.id);
export const PAST = ['fact', 'saryo']; // 기출 선지를 쓰는 유형
export function index(raw, shelf = null) { // 찾기 쉽게 정리한다. shelf가 있으면 항목과 짝지은 기출도 붙인다
  const byId = new Map(raw.items.map((q) => [q.id, q])), byZone = new Map(); for (const q of raw.items) byZone.set(q.z, [...(byZone.get(q.z) ?? []), q]);
  const past = new Map(); for (const [id, l] of Object.entries(shelf?.pair ?? {})) { const v = l.flatMap(([e, n, k, who]) => { const r = shelf.byId.get(e), q = r?.q.get(n); return byId.has(id) && q?.c && q.a?.length === 1 ? [{ r, q, k, who }] : []; }); if (v.length) past.set(id, v); }
  return { ...raw, byId, byZone, past, fit: new Map() };
}
function rivals(bank, q, r, n, ok = () => true) { // 가까운 갈래의 다른 항목부터 고른다
  const tiers = [(o) => o.g === q.g && era(o) === era(q), (o) => o.g === q.g, (o) => noun(bank, o) === noun(bank, q) && era(o) === era(q), (o) => noun(bank, o) === noun(bank, q), (o) => kind(bank, o) === kind(bank, q) && era(o) === era(q), (o) => kind(bank, o) === kind(bank, q)], out = [];
  for (const t of tiers) { for (const o of r.shuffle(bank.items.filter((v) => t(v) && ok(v)))) { if (out.length >= n) return out; if (!clash(o, q) && !out.some((v) => clash(v, o))) out.push(o); } }
  return out.length >= n ? out : null;
}
const dated = (q) => q.c.filter((c) => !VAGUE.test(c)), when = (q) => EVENT.includes(q.g) && q.y !== null && dated(q).length > 0;
const ask = (bank, q) => { const n = noun(bank, q); return n === '왕' ? '(가) 왕에 대한 설명으로 옳은 것은?' : n === '정부' ? '(가) 정부 시기에 있었던 사실로 옳은 것은?' : n === '시대' ? '(가) 시대의 생활 모습으로 옳은 것은?' : `(가) ${n}에 대한 설명으로 옳은 것은?`; };
const NOTE = ['학습 자료', '한국사 백과', '탐구 활동지'], choose = (q, r, right, wrong) => r.shuffle([{ ...right, ok: true, who: q.id }, ...wrong.map((o) => ({ ...o, ok: false }))]);
function board(q, r, lines) { return r.next() < 0.5 ? { kind: 'talk', lines } : { kind: 'note', title: r.pick(NOTE), lines }; }
const span = (bank, q, lv) => (o) => when(o) && era(o) === era(q) && Math.abs(o.y - q.y) > 1e-6 && (lv > 3 || Math.floor(o.y) !== Math.floor(q.y));
const pairs = (t) => { const s = t.replace(/[^가-힣0-9]/g, ''); return new Set(Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2))); };
const alike = (a, b) => { const x = pairs(a), y = pairs(b); return [...x].filter((v) => y.has(v)).length / Math.max(1, Math.min(x.size, y.size)); };
function gichul(bank, q, r, lv, src) { // 기출의 발문과 선지를 그대로 쓴다. 자료만 이 항목의 단서로 새로 만들고, 정답 선지와 겹치는 단서는 뺀다
  const l = bank.past.get(q.id); if (!l) return null; const g = r.pick(l), key = (g.k || g.q.a[0]) - 1, t = g.q.c[key], c = r.shuffle(q.c).map((v) => [alike(v, t), v]).sort((a, b) => a[0] - b[0]), far = c.filter((v) => v[0] < 0.25).map((v) => v[1]);
  const p = g.k ? ask(bank, q) : g.q.t, mark = /밑줄 ?[^\s]*\s*[‘'`“"]+\s*([^’'`”"]+?)\s*[’'`”"]+/.exec(p)?.[1] ?? (p.includes('(가)') ? '(가)' : ''), lines = (far.length ? far : [c[0][1]]).slice(0, lv > 3 ? 2 : 3);
  return { ask: p, pts: g.k ? PTS.fact : g.q.p ?? PTS.fact, from: { id: g.r.id, n: g.q.n, name: `제${g.r.round}회 ${g.q.n}번`, whole: !g.k }, mat: src ? { kind: 'src', lines: q.src, mark } : mark === '(가)' && r.next() < 0.5 ? { kind: 'talk', lines, mark } : { kind: 'note', title: r.pick(NOTE), lines, mark }, opts: g.q.c.map((v, i) => ({ t: v, ok: i === key, ...(i === key ? { who: q.id } : g.who[i] ? { who: g.who[i] } : {}) })) };
}
const MAKE = {
  fact(bank, q, r, lv) { const g = gichul(bank, q, r, lv); if (g) return g; const c = r.shuffle(q.c), w = rivals(bank, q, r, 4); return w && { ask: ask(bank, q), mat: board(q, r, c.slice(1, lv > 3 ? 2 : 3)), opts: choose(q, r, { t: c[0] }, w.map((o) => ({ t: r.pick(o.c), who: o.id }))) }; },
  saryo(bank, q, r, lv) { const g = q.src && gichul(bank, q, r, lv, true); if (g) return g; const w = q.src && rivals(bank, q, r, 4); return w && { ask: ask(bank, q).replace('(가)', '다음 자료와 관련된'), mat: { kind: 'src', lines: q.src }, opts: choose(q, r, { t: r.pick(q.c) }, w.map((o) => ({ t: r.pick(o.c), who: o.id }))) }; },
  name(bank, q, r, lv) { const w = rivals(bank, q, r, 4); return w && { ask: `(가)에 들어갈 ${josa(noun(bank, q), '으로', '로')} 옳은 것은?`, mat: board(q, r, r.shuffle(q.c).slice(0, lv > 2 ? 2 : 3)), opts: choose(q, r, { t: q.n }, w.map((o) => ({ t: o.n, who: o.id }))) }; },
  bogi(bank, q, r) {
    const w = rivals(bank, q, r, 2); if (!w) return null; const c = r.shuffle(q.c), PAIR = ['ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄷ', 'ㄴ, ㄹ', 'ㄷ, ㄹ']; let box, key;
    do { box = r.shuffle([{ t: c[0], who: q.id }, { t: c[1], who: q.id }, ...w.map((o) => ({ t: r.pick(o.c), who: o.id }))]); key = box.flatMap((v, i) => (v.who === q.id ? ['ㄱㄴㄷㄹ'[i]] : [])).join(', '); } while (!PAIR.includes(key));
    return { ask: ask(bank, q).replace('옳은 것은?', '옳은 것만을 <보기>에서 고른 것은?'), mat: { ...board(q, r, [c[2]]), box }, opts: PAIR.map((t) => ({ t, ok: t === key })) };
  },
  relic(bank, q, r) { const w = q.art && r.shuffle(bank.items.filter((o) => o.art && !clash(o, q))).slice(0, 4); return w?.length === 4 && { ask: '(가)에 해당하는 문화유산으로 옳은 것은?', mat: board(q, r, r.shuffle(q.c).slice(0, 2)), opts: choose(q, r, { art: q.art, t: '' }, w.map((o) => ({ art: o.art, t: '', who: o.id }))) }; },
  order(bank, q, r, lv) {
    const reign = REIGN.includes(q.g) && q.y !== null, l = when(q) ? bank.items.filter(span(bank, q, lv)) : reign ? bank.items.filter((o) => o.g === q.g && Math.floor(o.y) !== Math.floor(q.y)) : [], a = r.shuffle(l), b = a.find((o) => Math.abs(o.y - a[0].y) > 0.05 && (lv > 3 || Math.floor(o.y) !== Math.floor(a[0].y))); if (!b) return null;
    const box = r.shuffle([q, a[0], b]).map((o) => ({ t: r.pick(reign ? o.c : dated(o)), who: o.id, y: o.y })), M = ['(가)', '(나)', '(다)'], key = [0, 1, 2].sort((i, j) => box[i].y - box[j].y).map((i) => M[i]).join(' - ');
    const all = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => p.map((i) => M[i]).join(' - ')), drop = r.pick(all.filter((t) => t !== key));
    const word = q.g === '정부' ? '(가)~(다) 정부 시기의 사실을' : q.g === '식민정책' ? '(가)~(다) 정책을 시행된' : q.g === '풍속' ? '(가)~(다) 풍속을 한 해에 지내는' : reign ? '(가)~(다) 왕을 즉위한' : '(가)~(다)를 일어난';
    return { ask: `${word} 순서대로 옳게 나열한 것은?`, mat: { kind: 'seq', box: box.map(({ t, who }) => ({ t, who })) }, opts: all.filter((t) => t !== drop).map((t) => ({ t, ok: t === key })) };
  },
  when(bank, q, r, lv) {
    if (!when(q)) return null; const l = r.shuffle(bank.items.filter(span(bank, q, lv))), marks = []; for (const o of l) if (marks.length < 6 && marks.every((m) => Math.floor(m.y) !== Math.floor(o.y))) marks.push(o);
    marks.sort((a, b) => a.y - b.y); const at = marks.filter((m) => m.y < q.y).length - 1; if (marks.length < 6 || at < 0 || at > 4) return null;
    return { ask: '다음 상황이 나타난 시기를 연표에서 옳게 고른 것은?', mat: { kind: 'line', lines: [r.pick(dated(q))], marks: marks.map((m) => ({ y: lv > 4 ? '' : String(Math.floor(m.y)), who: m.id })) }, opts: ['(가)', '(나)', '(다)', '(라)', '(마)'].map((t, i) => ({ t, ok: i === at })) };
  },
  between(bank, q, r, lv) {
    if (!when(q)) return null; const l = bank.items.filter(span(bank, q, lv)).sort((a, b) => a.y - b.y), pre = l.filter((o) => o.y < q.y), post = l.filter((o) => o.y > q.y); if (!pre.length || !post.length) return null;
    const a = pre.at(-1 - r.int(Math.min(2, pre.length))), b = post[r.int(Math.min(2, post.length))], w = r.shuffle(l.filter((o) => o !== a && o !== b && (o.y < a.y - 0.05 || o.y > b.y + 0.05))).slice(0, 4); if (w.length < 4) return null;
    return { ask: '(가), (나) 사이의 시기에 있었던 사실로 옳은 것은?', mat: { kind: 'seq', box: [a, b].map((o) => ({ t: r.pick(dated(o)), who: o.id })) }, opts: choose(q, r, { t: r.pick(dated(q)) }, w.map((o) => ({ t: r.pick(dated(o)), who: o.id }))) };
  },
  map(bank, q, r) {
    if (!q.map) return null; const pins = [q], far = (a, b) => (Math.abs(a.map[0] - b.map[0]) > 0.62 || Math.abs(a.map[1] - b.map[1]) > 1.6); for (const o of r.shuffle(bank.items.filter((v) => v.map))) if (pins.length < 5 && pins.every((p) => far(p, o) && p.map[2] !== o.map[2])) pins.push(o);
    if (pins.length < 5) return null; pins.sort((a, b) => b.map[0] - a.map[0]); const land = noun(bank, q) === '지역';
    return { ask: land ? '다음 설명에 해당하는 지역을 지도에서 옳게 고른 것은?' : '다음 자료와 관련된 지역을 지도에서 옳게 고른 것은?', mat: { kind: 'map', lines: r.shuffle(q.c).slice(0, 2), pins: pins.map((o) => o.map) }, opts: pins.map((o, i) => ({ t: `(${'가나다라마'[i]})`, ok: o === q, place: o.map[2] })) };
  },
};
export function makeRound(bank, game, id, seed, lv = 1) {
  const q = bank.byId.get(id); if (!q || !Object.hasOwn(MAKE, game) || !Number.isInteger(seed)) return null; const m = MAKE[game](bank, q, rng(seed), lv); return m ? { game, id, pts: PTS[game], ...m } : null;
}
export function fits(bank, game, lv, q) { // 이 항목으로 이 유형을 만들 수 있는지. 한 번 센 것은 기억한다
  const k = `${game}:${lv}:${q.id}`; if (!bank.fit.has(k)) bank.fit.set(k, [3, 71, 905].every((s) => makeRound(bank, game, q.id, s, lv))); return bank.fit.get(k);
}
export const keyOf = (x) => x.opts.findIndex((o) => o.ok);
export const grade = (x, a) => (Array.isArray(a) && Number(a[0]) === keyOf(x) ? 1 : 0);
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], cho = (t) => [...t].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
export function hintOf(bank, x) { const q = bank.byId.get(x.id), y = q.t && !/^\d+\.|^음력|^양력/.test(q.t) ? q.t : ''; if (['when', 'between'].includes(x.game)) return y; if (x.game === 'order') { const w = x.mat.box[0].who, o = bank.byId.get(w); return `(가)는 ${o.n}`; } if (x.game === 'map') return `첫소리 ${cho(q.map[2])}`; return `첫소리 ${cho(q.n)}`; }
export const cutOf = (x) => { const r = rng(x.id.length * 131 + x.opts.length + keyOf(x) * 17); return r.shuffle(x.opts.flatMap((o, i) => (o.ok ? [] : [i]))).slice(0, 2); }; // 지울 틀린 선지 두 개
