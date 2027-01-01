// 저장값은 아는 칸만 골라 새로 만든다. 이상한 값은 버리고 나머지는 살린다.
import { cleanHousing } from './housing.js';
import { IDS, makeStoredRound } from './games.js';
import { foeTales } from './story.js';
import { ERAS, findSub, owned, tally, starSum, suitOpen } from './stage.js';
import { cleanRoam } from './roam.js';
import { cleanWork } from './work.js';
import { cleanLore } from './talk.js';
import { clean as cleanPast, none } from './past.js';
import { cleanRaid, lineup } from './raid.js';
export const empty = (B) => ({ v: 1, tick: 0, day: 1, clears: 0, log: {}, bond: Object.fromEntries(Object.keys(B.skill).map((k) => [k, 0])), read: {}, mate: Object.keys(B.skill)[0], team: [], party: [], best: 0, star: {}, arts: {}, housing: cleanHousing(null), suits: [], wear: {}, seen: [], tale: [], roam: {}, work: {}, lore: [], set: { sound: true, music: true, calm: false }, run: null, draft: null, past: none(), guide: { r: [], at: '' } });
const pages = (B) => ['0', ...B.stages.flatMap((s) => s.subs).filter((u) => u.zones.length === 1).map((u) => u.zones[0])]; // 공략집의 장
const num = (v, lo, hi, d) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : d), obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export function clean(bank, B, raw) {
  const e = empty(B), a = obj(raw); if (a.v !== 1) return e; const tick = num(a.tick, 0, 1e7, 0), log = {}, star = {};
  for (const [id, x] of Object.entries(obj(a.log))) if (bank.byId.has(id) && Array.isArray(x)) { const n = num(x[0], 1, 1e5, 1); log[id] = [n, num(x[1], 0, n, 0), num(x[2], 0, tick, 0), x[3] === true]; }
  for (const st of B.stages) for (const u of st.subs) { const v = obj(a.star)[u.id]; if (Number.isFinite(v)) star[u.id] = num(v, 0, 3, 0); } if (obj(a.star).open === true) star.open = true;
  for (const f of B.foes) if (obj(a.star)[f.id] === 1) star[f.id] = 1; { let n = 1; if (a.arts === undefined) while (n < B.stages.length && tally(B, star, n).pass) n++; else n = num(obj(a.star).old, 1, B.stages.length, 1); if (n > 1) star.old = n; } // 그림자가 생기기 전의 기록은 이미 연 시대를 그대로 열어 둔다
  const arts = Object.fromEntries(IDS.filter((g) => Number.isFinite(obj(a.arts)[g])).map((g) => [g, num(a.arts[g], 0, 100, 0)]));
  const pick = (src, f) => Object.fromEntries(Object.keys(B.skill).filter((k) => Object.hasOwn(obj(src), k)).map((k) => [k, f(src[k])])), mine = owned(B, star), team = Array.isArray(a.team) ? [...new Set(a.team)].filter((m) => mine.includes(m)).slice(0, 4) : [], party = Array.isArray(a.party) ? [...new Set(a.party)].filter((m) => lineup(B, star).includes(m)).slice(0, B.raid.team) : [];
  const suits = Array.isArray(a.suits) ? [...new Set(a.suits)].filter((v) => { const [n, k, x] = String(v).split('-'); return typeof v === 'string' && x === undefined && mine.includes(k) && Array.from({ length: ERAS }, (_, i) => String(i + 1)).includes(n) && suitOpen(B, star, Number(n)); }).slice(0, starSum(B, star)) : [];
  const wear = Object.fromEntries(Object.entries(obj(a.wear)).filter(([k, n]) => mine.includes(k) && (n === 0 || suits.includes(`${n}-${k}`))).map(([k, n]) => [k, Number(n)]));
  const run = cleanRun(bank, B, a.run), d = obj(a.draft), ok = run?.q && d.k === `${run.q.id}:${run.q.seed}` && Array.isArray(d.a) && d.a.length <= 60 && d.a.every((v) => typeof v === 'string' && v.length <= 24); // 만지던 판은 같은 문제일 때만 살린다
  return { ...e, tick, day: num(a.day, 1, 1e5, 1), clears: num(a.clears, 0, 1e5, 0), best: num(a.best, 0, 1e4, 0), log, star, arts, housing: cleanHousing(a.housing, arts, star, mine), suits, wear, team, party, roam: cleanRoam({ ...B.world?.zones, ...B.world6?.zones }, a.roam), work: cleanWork({ ...B.world?.zones, ...B.world6?.zones }, a.work), lore: cleanLore(a.lore), bond: { ...e.bond, ...pick(a.bond, (v) => num(v, 0, 1e6, 0)) }, read: pick(a.read, (v) => num(v, 0, 9, 0)), mate: mine.includes(a.mate) ? a.mate : e.mate, seen: Array.isArray(a.seen) ? IDS.filter((g) => a.seen.includes(g)) : [], tale: Array.isArray(a.tale) ? [...B.story, ...foeTales(B)].map((x) => x.id).filter((k) => a.tale.includes(k)) : [], set: { sound: obj(a.set).sound !== false, music: obj(a.set).music !== false, calm: obj(a.set).calm === true }, run, draft: ok ? { k: d.k, a: d.a } : null, past: cleanPast(B.past, a.past, B.stages.flatMap(s=>s.subs.filter(u=>!u.foe).map(u=>u.id))), guide: { r: Array.isArray(obj(a.guide).r) ? pages(B).filter((z) => a.guide.r.includes(z)) : [], at: pages(B).includes(obj(a.guide).at) ? a.guide.at : '' } };
}
function cleanRun(bank, B, r) {
  if (/^b\d$/.test(r?.sub)) return cleanRaid(B, r); // 피하기로 겨루던 때의 기록은 처음부터 다시 싸운다
  if (!r || r.v !== 1 || !Object.hasOwn(B.skill, r.mate) || !['route', 'rested', 'play', 'judged'].includes(r.phase)) return null;
  const int = (v, hi) => Number.isInteger(v) && v >= 0 && v <= hi, node = (o) => (['work', 'risk'].includes(o?.kind) && IDS.includes(o.game)) || ['rest', 'boss', 'drill'].includes(o?.kind), u = r.sub ? findSub(B, r.sub) : null;
  if (r.sub ? !u || r.concept : !bank.byZone.has(r.concept) || !['play', 'judged'].includes(r.phase)) return null;
  if (r.foe !== undefined) return null;
  if (!int(r.hp, 9) || (!r.hp && r.phase !== 'judged') || !int(r.max, 9) || !int(r.step, B.steps) || !int(r.hints, 9) || !int(r.bond, 1e4) || !int(r.combo, 1e3) || !int(r.best, 1e3) || !int(r.day, 1e5) || !int(r.seed, 2 ** 32)) return null;
  if (!Array.isArray(r.opts) || !r.opts.every(node) || r.opts.length > 4 || !Array.isArray(r.games) || !r.games.every((g) => IDS.includes(g)) || !Array.isArray(r.log) || r.log.length > 40 || !r.log.every((l) => bank.byId.has(l?.id) && IDS.includes(l.g) && l.s >= 0 && l.s <= 1 && int(l.k, 2 ** 32) && int(l.v, 9)) || (r.phase === 'route' && !r.opts.length)) return null;
  if (['play', 'judged'].includes(r.phase) && (!node(r.node) || !int(r.node.left, 9) || (r.phase === 'play' && !r.node.left) || !r.q || !int(r.q.lv, 9) || !makeStoredRound(bank, r.q.game, r.q.id, r.q.seed, r.q.lv))) return null;
  if (u && u.lv > 1 && !r.team) return null;
  if (r.team !== undefined && (!Array.isArray(r.team) || !r.team.length || r.team.length > 4 || r.team[0] !== r.mate || new Set(r.team).size !== r.team.length || !r.team.every((m) => Object.hasOwn(B.skill, m) && int(r.use?.[m], 2)) || !int(r.gauge, B.gauge))) return null;
  if ((r.hung !== undefined && r.hung !== true) || !Object.entries(obj(r.fx)).every(([k, v]) => ['veil', 'cut', 'twin', 'guard', 'retry', 'redo', 'drop', 'snack', 'next'].includes(k) && typeof v === 'boolean')) return null;
  const all = r.team ?? [r.mate], names = (l) => Array.isArray(l) && l.length <= 4 && l.every((m) => all.includes(m)); if (!names(r.act) || !names(r.paid) || !Object.entries(obj(r.own)).every(([m, v]) => all.includes(m) && int(v, 1e3))) return null;
  return JSON.parse(JSON.stringify(r));
}
