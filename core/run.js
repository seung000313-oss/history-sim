// 한 번의 파견. 갈림길 네 번과 마무리로 끝난다. 상태는 저장할 수 있는 값으로만 이루어진다.
import { rng } from './rng.js';
import { IDS, PAST, makeRound, grade } from './games.js';
import { pickOne, stock } from './deck.js';
import { findSub, inField, pairOf } from './stage.js';
import { earn, bondLevel } from './bond.js';

export const EXAM = [['1-1', 1], ['1-2', 1], ['1-3', 1], ['1-4', 2], ['1-5', 2], ['1-6', 2], ['2-1', 1], ['2-2', 1], ['2-3', 2], ['2-4', 1], ['2-5', 1], ['2-6', 2], ['3-1', 2], ['3-2', 2], ['3-3', 1], ['3-4', 2], ['3-5', 2], ['3-6', 2], ['4-1', 1], ['4-2', 1], ['4-3', 1], ['4-4', 2], ['4-5', 1], ['5-1', 1], ['5-2', 2], ['5-3', 2], ['5-4', 1], ['5-5', 2], ['6-1', 2], ['6-2', 2], ['6-3', 2], ['6-4', 1], ['6-5', 1]].flatMap(([z, n]) => Array(n).fill(z)); // 모의고사 50문항의 시대 배분
const has = (B, s, k) => (s.team ?? [s.mate]).some((m) => B.skill[m] === k);
export const topic = (bank, q) => ['e' + q.z[0], bank.groups[q.g][1]]; // 시대와 분야. 동료의 담당과 비교한다
export const fields = (bank, B, s) => (s.q ? (s.team ?? []).filter((m) => inField(B.field[m], topic(bank, bank.byId.get(s.q.id)))) : []);
export function newRun(bank, B, log, tick, { seed, mate, team = null, sub = null, concept = null, day = 1 }) {
  const u = sub ? findSub(B, sub) : null, crew = u && u.lv > 1 ? team ?? [mate] : null, me = { mate, team: crew }, exam = concept === 'exam', max = B.hp + (has(B, me, 'armor') ? 1 : 0);
  const s = { v: 1, seed: seed >>> 0, mate, sub, concept, day, hp: max, max, hints: exam ? 0 : (crew ? 0 : B.hints) + (has(B, me, 'hint') ? 2 : 0), combo: 0, best: 0, bond: 0, own: {}, act: [], paid: [], step: 0, phase: 'route', opts: [], node: null, q: null, log: [], games: [], ...(crew ? { team: crew, use: Object.fromEntries(crew.map((m) => [m, 2])), gauge: 0 } : {}) };
  if (!concept) return { ...s, opts: route(bank, B, s) };
  const t = { ...s, phase: 'play', node: { kind: 'drill', left: exam ? EXAM.length : 5 } }; return { ...t, q: next(bank, B, log, tick, t) };
}
export const level = (B, s) => (s.sub ? findSub(B, s.sub).lv : Number((s.concept === 'exam' ? EXAM[s.log.length] ?? '6' : s.concept)[0]));
function plan(B, s) { // 이 문제에 낼 유형과 구역. 구역을 다 쓰면 같은 시대의 앞 구역을 복습한다
  if (s.sub) { const u = findSub(B, s.sub), st = B.stages[u.stage - 1]; return { games: u.games, boss: u.boss, zones: u.zones, back: st.subs.slice(0, u.i).flatMap((v) => v.zones) }; }
  const z = s.concept === 'exam' ? EXAM[s.log.length] : s.concept, st = B.stages[Number(z[0]) - 1]; return { games: st.games, boss: st.boss, zones: [z], back: [] };
}
function route(bank, B, s) { // 갈림길에 유형 두 개(하나는 기출 유형)와, 두 번째·네 번째에는 쉼터나 고난도 구간을 놓는다
  const p = plan(B, s), u = findSub(B, s.sub), r = rng(s.seed + s.step * 7919 + 1), able = p.games.filter((g) => stock(bank, g, p.zones, u.lv) >= u.q), fresh = able.filter((g) => !s.games.includes(g)), mix = r.shuffle(fresh.length >= 3 ? fresh : able), old = r.shuffle(able.filter((g) => PAST.includes(g)))[0], l = old && !mix.slice(0, 2).some((g) => PAST.includes(g)) ? [old, ...mix.filter((g) => g !== old)] : mix, out = r.shuffle(l.slice(0, 2)).map((game) => ({ kind: 'work', game }));
  if (s.step % 2 === 1) out.push({ kind: 'rest' }); else if (l[2]) out.push({ kind: 'risk', game: l[2] }); return out;
}
function next(bank, B, log, tick, s, skip = []) {
  const r = rng(s.seed + s.log.length * 104729 + s.step * 31 + 5 + skip.length * 13), p = plan(B, s), lv = level(B, s), n = s.node, used = [...s.log.map((l) => l.id), ...skip], old = r.next() < 0.9 ? r.shuffle(p.games.filter((g) => PAST.includes(g))) : [], want = n.kind === 'boss' ? [...old, ...r.shuffle(p.boss)] : n.kind === 'drill' ? [...old, ...r.shuffle(p.games)] : [n.game], more = r.shuffle(p.games.filter((g) => !want.includes(g)));
  for (const [zones, off] of [[p.zones, used], [p.back, used], [[...p.zones, ...p.back], [...used.slice(-3), ...skip]]]) for (const game of [...want, ...more]) { // 유형보다 새 항목을 먼저 지킨다
    const q = pickOne(bank, log, tick, { game, zones, used: off, r, lv }); for (let k = 0; q && k < 9; k++) { const seed = Math.floor(r.next() * 2 ** 31); if (makeRound(bank, game, q.id, seed, lv)) return { game, id: q.id, seed, lv }; }
  }
  return null;
}
export const round = (bank, s) => (s.q ? makeRound(bank, s.q.game, s.q.id, s.q.seed, s.q.lv) : null);
export function choose(bank, B, log, tick, s, i) {
  const o = s.opts[i]; if (s.phase !== 'route' || !o) return s;
  if (o.kind === 'rest') return { ...s, hp: Math.min(s.max, s.hp + B.rest), phase: 'rested', node: o };
  const t = { ...s, node: { ...o, left: findSub(B, s.sub).q }, phase: 'play', games: [...s.games, o.game] }; return { ...t, q: next(bank, B, log, tick, t) };
}
export function hint(s) { return s.phase === 'play' && s.hints > 0 && !s.hinted ? { ...s, hints: s.hints - 1, hinted: true } : s; }
export const ready = (bank, B, s, who) => s.phase === 'play' && (s.use?.[who] === 2 || (s.use?.[who] === 1 && fields(bank, B, s).includes(who))); // 파견마다 한 번, 담당 문제에서는 두 번까지 쓴다
export function useSkill(bank, B, log, tick, s, who) {
  if (!ready(bank, B, s, who)) return s; const act = B.act[who], fx = s.fx ?? {}, bonus = fields(bank, B, s).includes(who) ? 2 : 0;
  const t = { ...s, act: [...new Set([...s.act, who])], use: { ...s.use, [who]: s.use[who] - 1 }, gauge: Math.min(B.gauge, s.gauge + bonus) };
  if (act === 'heal') return s.hp >= s.max ? s : { ...t, hp: s.hp + 1 };
  if (act === 'swap') { const q = next(bank, B, log, tick, s, [s.q.id]); return q ? { ...t, q, fx: {}, hinted: false } : s; }
  return fx[act] || (act === 'veil' && s.hinted) ? s : { ...t, fx: { ...fx, [act]: true } };
}
export function coop(B, s) { // 두 사람이 함께 쓰는 기술. 짝이 맞으면 틀려도 한 번 더 볼 수 있다
  if (s.phase !== 'play' || (s.team?.length ?? 0) < 2 || s.gauge < B.gauge) return s; const pair = pairOf(B, s.team);
  return { ...s, gauge: 0, fx: { ...s.fx, veil: true, cut: true, guard: true, ...(pair ? { retry: true } : {}) } };
}
// 답을 내면 채점하고 기록을 남긴다. 기록은 새 log와 tick으로 돌려준다
export function answer(bank, B, log, tick, s, a) {
  if (s.phase !== 'play' || !s.q) return { s, log, tick, result: null };
  const x = round(bank, s), ok = grade(x, a) === 1, old = log[s.q.id] ?? [0, 0, 0, false], T = tick + 1, fx = s.fx ?? {};
  if (!ok && fx.retry) { const seed = [1, 2, 3, 4, 5, 6].map((k) => s.q.seed + k).find((v) => makeRound(bank, s.q.game, s.q.id, v, s.q.lv)) ?? s.q.seed; return { s: { ...s, fx: { ...fx, retry: false }, q: { ...s.q, seed } }, log, tick, result: { ok: false, retry: true, hurt: 0 } }; }
  const drill = s.node.kind === 'drill', risk = s.node.kind === 'risk', mine = fields(bank, B, s).length > 0; let { hp, combo, best } = s, hurt = 0, got = {};
  if (ok) { combo++; best = Math.max(best, combo); got = earn(bank, B, s, old[0] > 0 && !old[3]); } else { combo = 0; if (!drill && !fx.guard) hurt = risk && !has(B, s, 'risky') && !mine ? B.riskHurt : 1; }
  hp = Math.max(0, hp - hurt);
  const n = { ...s, hp, combo, best, ...got, act: [], node: { ...s.node, left: s.node.left - 1 }, log: [...s.log, { id: s.q.id, g: s.q.game, s: ok ? 1 : 0, p: x.pts, k: s.q.seed, v: s.q.lv, a: Number(a?.[0]) || 0 }], phase: 'judged', hinted: false, ...(s.team ? { fx: {}, gauge: ok ? Math.min(B.gauge, s.gauge + 1 + (mine ? 1 : 0) + (risk ? 1 : 0)) : s.gauge } : {}) };
  return { s: n, log: { ...log, [s.q.id]: [old[0] + 1, old[1] + (ok ? 1 : 0), T, ok] }, tick: T, result: { ok, hurt } };
}
export function advance(bank, B, log, tick, s) {
  if (s.phase === 'judged') {
    if (s.hp <= 0) return { ...s, phase: 'end', q: null, clear: false };
    if (s.node.left > 0) { const q = next(bank, B, log, tick, s); if (q) return { ...s, phase: 'play', q }; }
    if (s.node.kind === 'boss' || s.node.kind === 'drill') return { ...s, phase: 'end', q: null, clear: true };
  } else if (s.phase !== 'rested') return s;
  const t = { ...s, step: s.step + 1, q: null, node: null };
  if (t.step >= B.steps) { const u = { ...t, node: { kind: 'boss', left: B.boss }, phase: 'play' }; return { ...u, q: next(bank, B, log, tick, u) }; }
  return { ...t, phase: 'route', opts: route(bank, B, t) };
}
export const points = (log) => ({ got: log.reduce((a, l) => a + (l.s ? l.p : 0), 0), all: log.reduce((a, l) => a + l.p, 0) });
export const faceOf = (B, star, bond) => (star < 3 ? star + 1 : 4 + B.warm.filter((v) => bondLevel(B, bond) >= v).length); // 통과 창의 표정 1~6. 별 3개부터는 호감도를 본다
export { IDS };
