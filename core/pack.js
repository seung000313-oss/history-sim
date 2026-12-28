// 진행 상황을 짧은 글자로 줄인다. 항목이 늘거나 순서가 바뀌어도 읽히게 id를 그대로 적는다. 압축은 app에서 한다
import { worth } from './past.js';
export function pack(S) {
  const log = Object.entries(S.log).map(([id, [n, ok, t, y]]) => `${id},${n.toString(36)},${ok.toString(36)},${(S.tick - t).toString(36)}${y ? '' : '!'}`).join(';'), keep = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v));
  return JSON.stringify({ p: 1, t: S.tick, d: S.day, c: S.clears, b: S.best, h: S.seen, m: S.mate, e: S.team, s: S.star, a: S.arts, y: S.housing, g: S.suits, w: S.wear, o: S.set, n: keep(S.bond), r: keep(S.read), l: log, u: S.run, f: S.draft, ...(worth(S.past) ? { q: S.past } : {}), ...(S.guide.at ? { j: S.guide } : {}) });
}
export function unpack(text) { // 결과는 clean을 거친다
  const a = JSON.parse(text); if (a?.v === 1) return a; if (a?.p !== 1) throw Error('기록이 아님'); const log = {};
  for (const w of a.l ? String(a.l).split(';') : []) { const bad = w.endsWith('!'), [id, n, ok, t] = (bad ? w.slice(0, -1) : w).split(','); log[id] = [parseInt(n, 36), parseInt(ok, 36), a.t - parseInt(t, 36), !bad]; }
  return { v: 1, tick: a.t, day: a.d, clears: a.c, best: a.b, seen: a.h, mate: a.m, team: a.e, star: a.s, arts: a.a, housing: a.y, suits: a.g, wear: a.w, set: a.o, bond: a.n, read: a.r, log, run: a.u, draft: a.f, past: a.q, guide: a.j };
}
