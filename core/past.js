// 기출 답안지. 회차마다 발문, 선지, 정답, 배점과 원문 그림·시험지의 주소가 있다. 그림 파일은 싣지 않는다.
// 내 답은 회차마다 50글자로 적는다. 0은 빈칸, 1~5는 고른 답, 6은 비운 채 제출한 문제다.
export const N = 50, LIMIT = 80 * 60, KEEP = 20, MEMO = 500, BLANK = '0'.repeat(N);
const web = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : null);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const SHARED = { 47: 47, 50: 46, 57: 35, 61: 29, 62: 49, 63: 47, 66: 30, 67: 47, 69: 47, 72: 47 }; // 회차 -> 두 문항이 함께 읽는 자료의 첫 번호
const shots = (round, n, t) => [...(SHARED[round] === n || SHARED[round] === n - 1 ? [`${round}/p${SHARED[round]}`] : []), ...(t ? [] : [`${round}/${n}`])]; // 글로 옮기지 못한 것은 시험지에서 자른 그림(assets/paper)을 쓴다
export function shelf(raw) { // 자료를 화면과 채점이 쓰는 모양으로 바꾼다. 모르는 정답과 배점은 null로 둔다
  const list = [], byId = new Map();
  for (const e of raw.exams) {
    if (byId.has(e.id)) continue; const q = new Map(), base = /^https:\/\/cbtbank\.kr\//.test(e.url), pic = `https://cbtbank.kr/images/k1/${e.id}/${e.id}m`;
    e.q.slice(0, N).forEach(([a, p, t, c, x = {}], i) => { // x: 자료 그림(s), 선지 그림(b), 다른 원문 주소(u), 시험지 쪽(d, 모르면 0), 모두 정답(all)
      const n = i + 1, l = [a].flat().filter((v) => Number.isInteger(v) && v >= 1 && v <= 5);
      q.set(n, { n, a: l.length ? l : null, p: [1, 2, 3].includes(p) ? p : null, all: !!x.all, url: web(x.u) ?? web(e.url + (base ? '-' : '/') + n), t: t || null, c: Array.isArray(c) ? c : null, img: x.s ? `${pic}${n}.gif` : null, pics: x.b ? [1, 2, 3, 4, 5].map((k) => `${pic}${n}b${k}${x.b === 2 ? '-1' : ''}.gif`) : null, page: x.d || null, shots: x.d === undefined ? [] : shots(e.round, n, t), pdf: x.d === undefined || !web(e.pdf) ? null : e.pdf + (x.d ? `#page=${x.d}` : ''), era: Number(e.era?.[i]) || 0 });
    });
    const r = { id: e.id, round: e.round, date: e.date, year: Number(e.date.slice(0, 4)), level: e.label.includes('고급') ? '고급' : '심화', q, url: web(e.url), paper: web(e.paper), fix: web(e.fix), source: e.source };
    r.name = `제${r.round}회 ${r.level}`; byId.set(r.id, r); list.push(r);
  }
  return { list: list.sort((a, b) => b.round - a.round), byId, asOf: raw.asOf, pair: raw.pair ?? {} };
}
export const mark = (x, v) => (x.all ? true : x.a ? x.a.includes(Number(v)) : null); // 맞음, 틀림, 정답 미확인(null)
export function score(r, line) {
  const s = { got: 0, max: 0, ok: 0, blank: 0, unknown: 0 };
  for (const x of r.q.values()) {
    const v = Number(line[x.n - 1]), m = mark(x, v); if (v < 1 || v > 5) s.blank++;
    if (m) s.ok++; if (m === null || x.p === null) { s.unknown++; continue; } s.max += x.p; if (m) s.got += x.p;
  }
  return s;
}
export function gradeOf(r, s) { // 급수 기준은 심화 80/70/60, 옛 고급 70/60점이다. 배점을 다 모르면 매기지 않는다
  if (s.max !== 100) return null; const i = (r.level === '고급' ? [70, 60] : [80, 70, 60]).findIndex((v) => s.got >= v); return i < 0 ? '불합격' : `${i + 1}급`;
}
export const none = () => ({ last: {}, star: [], memo: {}, hist: {}, cur: null, at: null });
export const qid = (id, n) => `${id}-${n}`;
const put = (line, n, v) => line.slice(0, n - 1) + v + line.slice(n);
export const lineOf = (p, id) => p.last[id] ?? BLANK;
export const solve = (p, id, n, v) => { const line = put(lineOf(p, id), n, v), last = { ...p.last, [id]: line }; if (line === BLANK) delete last[id]; return { ...p, last }; };
export const flip = (p, k) => ({ ...p, star: p.star.includes(k) ? p.star.filter((v) => v !== k) : [...p.star, k] });
export const note = (p, k, t) => { const memo = { ...p.memo }, v = t.slice(0, MEMO); if (v.trim()) memo[k] = v; else delete memo[k]; return { ...p, memo }; };
// 실전. 시각은 밖에서 받는다. 앱을 꺼도 시간은 흐른다
export const begin = (p, id, now) => ({ ...p, cur: { id, n: 1, a: BLANK, from: now } });
export const pen = (p, n, v) => ({ ...p, cur: { ...p.cur, a: put(p.cur.a, n, Number(p.cur.a[n - 1]) === v ? 0 : v) } }); // 같은 답을 다시 누르면 지운다
export const left = (cur, now) => Math.max(0, Math.min(LIMIT, LIMIT - Math.floor((now - cur.from) / 1000)));
export function submit(p, now) { // 채점 이력에 [시작 시각, 걸린 초, 답]을 남긴다. 점수는 볼 때마다 다시 센다
  const c = p.cur; if (!c) return p;
  return { ...p, cur: null, last: { ...p.last, [c.id]: c.a.replaceAll('0', '6') }, hist: { ...p.hist, [c.id]: [[c.from, LIMIT - left(c, now), c.a], ...(p.hist[c.id] ?? [])].slice(0, KEEP) } };
}
export const wrongs = (p, r) => [...r.q.values()].filter((x) => { const v = lineOf(p, r.id)[x.n - 1]; return v !== '0' && mark(x, v) === false; }).map((x) => x.n);
export const best = (p, r) => Math.max(-1, ...(p.hist[r.id] ?? []).map((h) => score(r, h[2]).got));
export const count = (p) => Object.values(p.last).reduce((s, l) => s + l.replaceAll('0', '').length, 0);
const ownWorth = (p) => count(p) + p.star.length + Object.keys(p.memo).length + Object.keys(p.hist).length + (p.cur ? 1 : 0);
export const worth = (p) => ownWorth(p) + Object.values(p.chapters ?? {}).reduce((s,c)=>s+ownWorth(c),0);
// Each chapter has a separate answer sheet, bookmarks and notes; never write to archive.
export const chapterProgress = (p, zone) => p.chapters?.[zone] ?? none();
export const setChapterProgress = (p, zone, value) => ({...p,chapters:{...p.chapters,[zone]:value}});
function cleanOne(sh, raw) { // 아는 회차와 문항만 살린다
  const a = obj(raw), out = none(), ln = (s, hi) => typeof s === 'string' && s.length === N && new RegExp(`^[0-${hi}]+$`).test(s), int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const known = (k) => { const m = /^(.+)-(\d+)$/.exec(k); return !!m && !!sh.byId.get(m[1])?.q.has(Number(m[2])); };
  for (const id of sh.byId.keys()) {
    if (Object.hasOwn(obj(a.last), id) && ln(a.last[id], 6)) out.last[id] = a.last[id];
    const h = Object.hasOwn(obj(a.hist), id) && Array.isArray(a.hist[id]) ? a.hist[id].filter((v) => Array.isArray(v) && int(v[0], 0, 1e14) && int(v[1], 0, LIMIT) && ln(v[2], 5)).slice(0, KEEP).map((v) => v.slice(0, 3)) : []; if (h.length) out.hist[id] = h;
  }
  if (Array.isArray(a.star)) out.star = [...new Set(a.star)].filter((k) => typeof k === 'string' && known(k));
  for (const [k, t] of Object.entries(obj(a.memo))) if (known(k) && typeof t === 'string' && t.trim()) out.memo[k] = t.slice(0, MEMO);
  const c = obj(a.cur); if (sh.byId.has(c.id) && int(c.n, 1, N) && ln(c.a, 5) && int(c.from, 0, 1e14)) out.cur = { id: c.id, n: c.n, a: c.a, from: c.from };
  if (Array.isArray(a.at) && sh.byId.has(a.at[0]) && int(a.at[1], 1, N)) out.at = [a.at[0], a.at[1]];
  return out;
}
export function clean(sh, raw, chapterIds) {
  const out=cleanOne(sh,raw), chapters={}, ids=chapterIds?new Set(chapterIds):null;
  for(const [zone,record] of Object.entries(obj(raw?.chapters))) {
    if(!/^\d-\d$/.test(zone)||(ids&&!ids.has(zone)))continue;
    const p=cleanOne(sh,record);p.cur=null;p.hist={};
    if(ownWorth(p)||p.at)chapters[zone]=p;
  }
  if(Object.keys(chapters).length)out.chapters=chapters;
  return out;
}
export const at = (sh, k) => { const m = /^(.+)-(\d+)$/.exec(k ?? ''), r = sh.byId.get(m?.[1]), x = r?.q.get(Number(m[2])); return x ? { r, x, k } : null; };
export const SETS = { wrong: '오답', star: '즐겨찾기', memo: '메모' };
export function gather(sh, p, kind) { // 모음 하나에 든 문항을 회차 순서로 고른다. 시대는 e1~e6으로 적는다
  const e = /^e([1-6])$/.exec(kind)?.[1], ok = { wrong: (r) => wrongs(p, r), star: (r) => [...r.q.keys()].filter((n) => p.star.includes(qid(r.id, n))), memo: (r) => [...r.q.keys()].filter((n) => p.memo[qid(r.id, n)]) }[kind] ?? (e ? (r) => [...r.q.values()].filter((x) => x.era === Number(e)).map((x) => x.n) : () => []);
  return sh.list.map((r) => ({ r, n: ok(r) })).filter((v) => v.n.length);
}

// A chapter is an explicit list of zones. Existing concept-to-exam links are
// the verified association; era-only questions are not silently assigned.
export function chapterGather(sh, bank, zones) {
  const wanted = new Set();
  for (const z of zones ?? []) for (const item of bank.byZone.get(z) ?? []) {
    for (const { r, n } of bank.past.get(item.id) ?? []) {
      if (sh.byId.get(r.id)?.q.has(n)) wanted.add(qid(r.id, n));
    }
  }
  return sh.list.map(r => ({ r, n: [...r.q.keys()].filter(n => wanted.has(qid(r.id,n))) }))
    .filter(v=>v.n.length);
}
export const chapterKeys = (sh,bank,zones) => chapterGather(sh,bank,zones).flatMap(({r,n})=>n.map(i=>qid(r.id,i)));
