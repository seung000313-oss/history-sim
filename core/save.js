// 저장값은 아는 칸만 골라 새로 만든다. 이상한 값은 버리고 나머지는 살린다.
import { IDS, makeRound } from './games.js';
import { findSub, owned } from './stage.js';
import { EXAM } from './run.js';
import { clean as cleanPast, none } from './past.js';
export const empty = (B) => ({ v: 1, tick: 0, day: 1, clears: 0, log: {}, bond: Object.fromEntries(Object.keys(B.skill).map((k) => [k, 0])), read: {}, mate: Object.keys(B.skill)[0], team: [], best: 0, exam: null, star: {}, set: { sound: true }, run: null, draft: null, past: none() });
const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export function clean(bank, B, raw) {
  const e = empty(B), a = obj(raw); if (a.v !== 1) return e; const tick = num(a.tick, 0, 1e7, 0), log = {}, star = {};
  for (const [id, x] of Object.entries(obj(a.log))) if (bank.byId.has(id) && Array.isArray(x)) { const n = num(x[0], 1, 1e5, 1); log[id] = [n, num(x[1], 0, n, 0), num(x[2], 0, tick, 0), x[3] === true]; }
  for (const st of B.stages) for (const u of st.subs) { const v = obj(a.star)[u.id]; if (Number.isFinite(v)) star[u.id] = num(v, 0, 3, 0); } if (obj(a.star).open === true) star.open = true;
  const pick = (src, f) => Object.fromEntries(Object.keys(B.skill).filter((k) => Object.hasOwn(obj(src), k)).map((k) => [k, f(src[k])])), mine = owned(B, star), team = Array.isArray(a.team) ? [...new Set(a.team)].filter((m) => mine.includes(m)).slice(0, 4) : [];
  const run = cleanRun(bank, B, a.run), d = obj(a.draft), ok = run?.q && d.k === `${run.q.id}:${run.q.seed}` && Array.isArray(d.a) && d.a.length <= 5 && d.a.every((v) => /^[0-4]$/.test(v)); // 지운 선지는 같은 문제일 때만 살린다
  return { ...e, tick, day: num(a.day, 1, 1e5, 1), clears: num(a.clears, 0, 1e5, 0), best: num(a.best, 0, 1e4, 0), exam: Number.isFinite(a.exam) ? num(a.exam, 0, 100, 0) : null, log, star, team, bond: { ...e.bond, ...pick(a.bond, (v) => num(v, 0, 1e6, 0)) }, read: pick(a.read, (v) => num(v, 0, 9, 0)), mate: mine.includes(a.mate) ? a.mate : e.mate, set: { sound: obj(a.set).sound !== false }, run, draft: ok ? { k: d.k, a: d.a } : null, past: cleanPast(B.past, a.past) };
}
function cleanRun(bank, B, r) {
  if (!r || r.v !== 1 || !Object.hasOwn(B.skill, r.mate) || !['route', 'rested', 'play', 'judged'].includes(r.phase)) return null;
  const int = (v, hi) => Number.isInteger(v) && v >= 0 && v <= hi, node = (o) => (['work', 'risk'].includes(o?.kind) && IDS.includes(o.game)) || ['rest', 'boss', 'drill'].includes(o?.kind), u = r.sub ? findSub(B, r.sub) : null;
  if (r.sub ? !u || r.concept : !(r.concept === 'exam' || bank.byZone.has(r.concept)) || !['play', 'judged'].includes(r.phase)) return null;
  if (!int(r.hp, 9) || (!r.hp && r.phase !== 'judged') || !int(r.max, 9) || !int(r.step, B.steps) || !int(r.hints, 9) || !int(r.bond, 1e4) || !int(r.combo, 1e3) || !int(r.best, 1e3) || !int(r.day, 1e5) || !int(r.seed, 2 ** 32)) return null;
  if (!Array.isArray(r.opts) || !r.opts.every(node) || r.opts.length > 3 || !Array.isArray(r.games) || !r.games.every((g) => IDS.includes(g)) || !Array.isArray(r.log) || r.log.length > EXAM.length || !r.log.every((l) => bank.byId.has(l?.id) && IDS.includes(l.g) && int(l.s, 1) && int(l.p, 3) && int(l.k, 2 ** 32) && int(l.v, 9) && int(l.a, 9)) || (r.phase === 'route' && !r.opts.length)) return null;
  if (['play', 'judged'].includes(r.phase) && (!node(r.node) || !int(r.node.left, EXAM.length) || (r.phase === 'play' && !r.node.left) || !r.q || !int(r.q.lv, 9) || !makeRound(bank, r.q.game, r.q.id, r.q.seed, r.q.lv))) return null;
  if (r.concept === 'exam' && r.log.length + r.node.left !== EXAM.length) return null;
  if (u && u.lv > 1 && !r.team) return null;
  if (r.team !== undefined && (!Array.isArray(r.team) || !r.team.length || r.team.length > 4 || r.team[0] !== r.mate || new Set(r.team).size !== r.team.length || !r.team.every((m) => Object.hasOwn(B.skill, m) && int(r.use?.[m], 2)) || !int(r.gauge, B.gauge) || !Object.entries(obj(r.fx)).every(([k, v]) => ['veil', 'cut', 'guard', 'retry'].includes(k) && typeof v === 'boolean'))) return null;
  const all = r.team ?? [r.mate], names = (l) => Array.isArray(l) && l.length <= 4 && l.every((m) => all.includes(m)); if (!names(r.act) || !names(r.paid) || !Object.entries(obj(r.own)).every(([m, v]) => all.includes(m) && int(v, 1e3))) return null;
  return JSON.parse(JSON.stringify(r));
}
