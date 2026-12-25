// 한 번의 파견. 갈림길 네 번과 마무리로 끝난다. 상태는 저장할 수 있는 값으로만 이루어진다.
import { rng } from './rng.js';
import { IDS, makeRound, grade, fits } from './games.js';
import { pickOne, stock } from './deck.js';
import { findSub, inField, pairOf } from './stage.js';
import { earn, bondLevel } from './bond.js';

export const whose = (B, s, k) => (s.team ?? [s.mate]).find((m) => B.skill[m] === k), has = (B, s, k) => !!whose(B, s, k); // 특성은 열여덟 가지가 모두 다르다
const HINTS = 9, MANY = 3, NEAR = 0.3; // 귀띔 최대 개수, 연속 통과 보상 간격, 완충이 막아 주는 점수
export function auto(B, log, s) { // 판이 열릴 때 특성으로 저절로 열리는 단서. [인물, veil 또는 cut]
  if (!s.q || !s.node) return []; const old = log[s.q.id], n = s.node, out = [], add = (k, v) => { const m = whose(B, s, k); if (m) out.push([m, v]); };
  if (old && !old[3]) add('note', 'veil'); if (n.kind === 'boss' && (s.foe === undefined ? n.left >= B.boss - 1 : s.log.length < 2)) add('deduce', 'veil'); if (s.log.length && s.log.at(-1).s < B.ok) add('meddle', 'cut'); if (n.kind === 'risk') add('scout', 'cut'); return out;
}
const open = (B, log, s) => ({ ...s, fx: { ...s.fx, ...Object.fromEntries(auto(B, log, s).map(([, v]) => [v, true])) } });
const held = (s) => (s.fx?.next ? { next: true } : {}); // 항목을 바꿔도 다음 판의 준비는 남는다
export const topic = (bank, q) => ['e' + q.z[0], bank.groups[q.g][1]]; // 시대와 분야. 동료의 담당과 비교한다
export const fields = (bank, B, s) => (s.q ? (s.team ?? []).filter((m) => inField(B.field[m], topic(bank, bank.byId.get(s.q.id)))) : []);
export function newRun(bank, B, log, tick, { seed, mate, team = null, sub = null, concept = null, day = 1 }) {
  const u = sub ? findSub(B, sub) : null, crew = u && u.lv > 1 ? team ?? [mate] : null, me = { mate, team: crew }, max = B.hp + (has(B, me, 'armor') ? 1 : 0);
  const s = { v: 1, seed: seed >>> 0, mate, sub, concept, day, hp: max, max, hints: (crew ? 0 : B.hints) + (has(B, me, 'hint') ? 2 : 0) + (has(B, me, 'mark') ? 1 : 0), combo: 0, best: 0, bond: 0, own: {}, act: [], paid: [], step: 0, phase: 'route', opts: [], node: null, q: null, log: [], games: [], ...(crew ? { team: crew, use: Object.fromEntries(crew.map((m) => [m, 2])), gauge: 0 } : {}) };
  if (u?.foe) { const t = { ...s, foe: B.foe.hp, phase: 'play', node: { kind: 'boss', left: 2 } }; return open(B, log, { ...t, q: next(bank, B, log, tick, t) }); }
  if (!concept) return { ...s, opts: route(bank, B, s) };
  const t = { ...s, phase: 'play', node: { kind: 'drill', left: 5 } }; return open(B, log, { ...t, q: next(bank, B, log, tick, t) });
}
export const level = (B, s) => (s.sub ? findSub(B, s.sub).lv : Number(s.concept[0]));
function plan(B, s) { // 이 판에 낼 놀이와 구역. 구역을 다 쓰면 같은 시대의 앞 구역을 복습한다
  if (s.foe !== undefined) { const u = findSub(B, s.sub), all = [...new Set([...u.boss, ...u.games])]; return { games: all, boss: all, zones: u.zones, back: [] }; }
  if (s.sub) { const u = findSub(B, s.sub), st = B.stages[u.stage - 1]; return { games: u.games, boss: u.boss, zones: u.zones, back: st.subs.slice(0, u.i).flatMap((v) => v.zones) }; }
  const st = B.stages[Number(s.concept[0]) - 1]; return { games: st.games, boss: st.boss, zones: [s.concept], back: [] };
}
function route(bank, B, s) { // 갈림길에 놀이 두 개와, 두 번째·네 번째에는 쉼터나 고난도 구간을 놓는다
  const p = plan(B, s), u = findSub(B, s.sub), r = rng(s.seed + s.step * 7919 + 1), able = p.games.filter((g) => stock(bank, g, p.zones, u.lv) >= u.q), fresh = able.filter((g) => !s.games.includes(g)), l = r.shuffle(fresh.length >= 3 ? fresh : able), out = l.slice(0, 2).map((game) => ({ kind: 'work', game }));
  if (s.step % 2 === 0 && l[2]) out.push({ kind: 'risk', game: l[2] }); if (s.step % 2 === 1 || has(B, s, 'guide')) out.push({ kind: 'rest' }); return out;
}
function next(bank, B, log, tick, s, skip = []) { // 마무리와 연습에서는 한 번 한 놀이를 뒤로 미룬다
  const r = rng(s.seed + s.log.length * 104729 + s.step * 31 + 5 + skip.length * 13), p = plan(B, s), lv = level(B, s), n = s.node, used = [...s.log.map((l) => l.id), ...skip], late = (l) => { const done = s.log.slice(-4).map((v) => v.g); return r.shuffle(l).sort((a, b) => done.includes(a) - done.includes(b)); }, want = n.kind === 'boss' ? late(p.boss) : n.kind === 'drill' ? late(p.games) : [n.game], more = r.shuffle(p.games.filter((g) => !want.includes(g)));
  for (const [zones, off] of [[p.zones, used], [p.back, used], [[...p.zones, ...p.back], [...used.slice(-3), ...skip]]]) for (const game of [...want, ...more]) { // 놀이보다 새 항목을 먼저 지킨다
    const q = pickOne(bank, log, tick, { game, zones, used: off, r, lv }); for (let k = 0; q && k < 9; k++) { const seed = Math.floor(r.next() * 2 ** 31); if (makeRound(bank, game, q.id, seed, lv)) return { game, id: q.id, seed, lv }; }
  }
  return null;
}
export const restOf = (B, s) => B.rest + (has(B, s, 'nurse') ? 1 : 0);
export const round = (bank, s) => (s.q ? makeRound(bank, s.q.game, s.q.id, s.q.seed, s.q.lv) : null);
export function choose(bank, B, log, tick, s, i) {
  const o = s.opts[i]; if (s.phase !== 'route' || !o) return s;
  if (o.kind === 'rest') return { ...s, hp: Math.min(s.max, s.hp + restOf(B, s)), phase: 'rested', node: o };
  const t = { ...s, node: { ...o, left: findSub(B, s.sub).q }, phase: 'play', games: [...s.games, o.game] }; return open(B, log, { ...t, q: next(bank, B, log, tick, t) });
}
export function hint(s) { return s.phase === 'play' && s.hints > 0 && !s.hinted ? { ...s, hints: s.hints - 1, hinted: true } : s; }
function remade(bank, B, s) { // 같은 항목으로 할 수 있는 다른 놀이 하나
  const p = plan(B, s), r = rng(s.q.seed + 77), l = r.shuffle([...new Set([...p.games, ...p.boss])].filter((g) => g !== s.q.game && fits(bank, g, s.q.lv, bank.byId.get(s.q.id))));
  for (const game of l) for (let k = 0; k < 9; k++) { const seed = Math.floor(r.next() * 2 ** 31); if (makeRound(bank, game, s.q.id, seed, s.q.lv)) return { ...s.q, game, seed }; } return null;
}
const final = (s) => s.node.kind === 'boss' && s.node.left === 1, spent = (s, who) => (s.team ?? []).filter((m) => m !== who && s.use[m] < 2).sort((a, b) => s.use[a] - s.use[b])[0];
const CAN = { // 지금 써서 얻는 것이 있을 때만 단추가 켜진다
  heal: (B, s) => s.hp < s.max, aid: (B, s) => s.hp <= 2, snack: (B, s) => s.hp < s.max && !s.fx?.snack, charge: (B, s) => s.gauge < B.gauge, tips: (B, s) => s.hints < HINTS, echo: (B, s, who) => !!spent(s, who), yell: (B, s) => !s.fx?.veil && !s.hinted, lock: (B, s) => !s.node.lock, next: (B, s) => !s.fx?.next && !final(s), skip: (B, s) => !final(s), swap: () => true, remake: (B, s, who, bank) => !!remade(bank, B, s),
};
export function ready(bank, B, s, who) { // 파견마다 한 번, 담당 문제에서는 두 번까지 쓴다
  if (s.phase !== 'play' || !(s.use?.[who] === 2 || (s.use?.[who] === 1 && fields(bank, B, s).includes(who)))) return false; const act = B.act[who]; return CAN[act] ? CAN[act](B, s, who, bank) : !s.fx?.[act];
}
export function useSkill(bank, B, log, tick, s, who) {
  if (!ready(bank, B, s, who)) return s; const act = B.act[who], fx = s.fx ?? {}, fill = (n) => Math.min(B.gauge, s.gauge + n), bonus = fields(bank, B, s).includes(who) ? 2 : 0, up = (n) => ({ hp: Math.min(s.max, s.hp + n) });
  const t = { ...s, act: [...new Set([...s.act, who])], use: { ...s.use, [who]: s.use[who] - 1 }, gauge: fill(bonus) }, fresh = (q) => (q ? open(B, log, { ...t, q, fx: held(s), hinted: false }) : s);
  switch (act) {
    case 'heal': return { ...t, ...up(1) }; case 'aid': return { ...t, ...up(2) }; case 'charge': return { ...t, gauge: fill(bonus + 3) }; case 'tips': return { ...t, hints: Math.min(HINTS, s.hints + 2) };
    case 'yell': return { ...t, gauge: fill(bonus + 2), fx: { ...fx, veil: true } }; case 'guard': return { ...t, gauge: fill(bonus + 2), fx: { ...fx, guard: true } }; case 'lock': return { ...t, node: { ...s.node, lock: true } };
    case 'echo': return { ...t, use: { ...t.use, [spent(s, who)]: 2 } }; case 'swap': return fresh(next(bank, B, log, tick, s, [s.q.id])); case 'remake': return fresh(remade(bank, B, s));
    case 'skip': return advance(bank, B, log, tick, { ...t, phase: 'judged', hinted: false, fx: held(s), node: { ...s.node, left: s.node.left - 1 } }, [s.q.id]);
    default: return { ...t, fx: { ...fx, [act]: true } };
  }
}
export function coop(B, s) { // 두 사람이 함께 쓰는 기술. 짝이 맞으면 틀려도 한 번 더 볼 수 있다
  if (s.phase !== 'play' || (s.team?.length ?? 0) < 2 || s.gauge < B.gauge) return s; const pair = pairOf(B, s.team);
  return { ...s, gauge: 0, fx: { ...s.fx, veil: true, cut: true, guard: true, ...(pair ? { retry: true } : {}) } };
}
// 답을 내면 채점하고 기록을 남긴다. 기록은 새 log와 tick으로 돌려준다
export const blow = (B, score, art) => Math.round(B.foe.hit + score * B.foe.skill + Math.max(0, Math.min(100, art)) / 100 * B.foe.art); // 통과한 판이 그림자에게 주는 피해. 기예는 덤이다
export function answer(bank, B, log, tick, s, a, art = 0) {
  if (s.phase !== 'play' || !s.q) return { s, log, tick, result: null };
  const x = round(bank, s), score = grade(x, a), ok = score >= B.ok - 1e-9, old = log[s.q.id] ?? [0, 0, 0, false], T = tick + 1, fx = s.fx ?? {};
  if (!ok && fx.retry) { const seed = [1, 2, 3, 4, 5, 6].map((k) => s.q.seed + k).find((v) => makeRound(bank, s.q.game, s.q.id, v, s.q.lv)) ?? s.q.seed; return { s: { ...s, fx: { ...fx, retry: false }, q: { ...s.q, seed } }, log, tick, result: { ok: false, score, retry: true, hurt: 0 } }; }
  if (!ok && fx.redo) { // 놓친 판을 없던 일로 하고 새 항목으로 다시 한다. 틀린 것은 복습하도록 남긴다
    const l = { ...log, [s.q.id]: [old[0] + 1, old[1], T, false] }, q = next(bank, B, l, T, s, [s.q.id]), { redo, veil, cut, twin, ...left } = fx; if (q) return { s: open(B, l, { ...s, q, fx: left, hinted: false }), log: l, tick: T, result: { ok, score, retry: true, fresh: true, hurt: 0 } };
  }
  const drill = s.node.kind === 'drill', risk = s.node.kind === 'risk', mine = fields(bank, B, s).length > 0, help = [], by = (k, what) => { const m = whose(B, s, k); if (m) help.push([m, what]); return !!m; }; let { hp, combo, best, hints, hung } = s, hurt = 0, got = {}; // help: 이 판에서 힘을 낸 특성
  if (ok) {
    combo++; best = Math.max(best, combo); got = earn(bank, B, s, old[0] > 0 && !old[3]); if (fx.snack) hp = Math.min(s.max, hp + 2);
    if (combo % MANY === 0) { if (hints < HINTS && by('whistle', 'hint')) hints++; if (hp < s.max && by('meal', 'hp')) hp++; } if (s.hinted && score >= 1 && hints < HINTS && by('mark', 'hint')) hints++;
  } else {
    combo = 0; if (!drill && !fx.guard && !s.node.lock) {
      hurt = risk && !mine && !by('risky', 'less') ? B.riskHurt : 1;
      if ((score >= NEAR - 1e-9 && by('near', 'keep')) || (s.log.at(-1)?.s >= 1 && by('sharp', 'keep')) || (!s.log.some((l) => l.s < B.ok) && by('shield', 'keep'))) { hurt = 0; if (help[0][1] === 'less') help.shift(); }
      else if (hp <= hurt && !hung && by('hang', 'hang')) { hurt = hp - 1; hung = true; }
    }
  }
  hp = Math.max(0, hp - hurt);
  const cutout = !ok && fx.drop, dmg = s.foe !== undefined && ok ? Math.min(s.foe, blow(B, score, art)) : 0, n = { ...s, ...(dmg ? { foe: s.foe - dmg } : {}), hp, combo, best, hints, ...(hung ? { hung } : {}), ...got, act: [], node: { ...s.node, left: s.node.left - 1 }, log: [...s.log, { id: s.q.id, g: s.q.game, s: Math.round(score * 100) / 100, k: s.q.seed, v: s.q.lv, ...(cutout ? { x: true } : {}) }], phase: 'judged', hinted: false, fx: fx.next ? { veil: true, cut: true } : {}, ...(s.team ? { gauge: ok ? Math.min(B.gauge, s.gauge + 1 + (mine ? 1 : 0) + (risk ? 1 : 0)) : s.gauge } : {}) };
  return { s: n, log: { ...log, [s.q.id]: [old[0] + 1, old[1] + (ok ? 1 : 0), T, ok] }, tick: T, result: { ok, score, hurt, help, ...(dmg ? { dmg } : {}), ...(cutout ? { drop: true } : {}) } };
}
export function advance(bank, B, log, tick, s, skip = []) {
  if (s.phase === 'judged') {
    if (s.hp <= 0) return { ...s, phase: 'end', q: null, clear: false };
    if (s.foe === 0) return { ...s, phase: 'end', q: null, clear: true };
    if (s.foe !== undefined && !skip.length) return { ...s, phase: 'duel', q: null, node: { kind: 'boss', left: 2 } };
    if (s.foe !== undefined) s = { ...s, node: { ...s.node, left: 2 } };
    if (s.node.left > 0) { const q = next(bank, B, log, tick, s, skip); if (q) return open(B, log, { ...s, phase: 'play', q }); }
    if (s.node.kind === 'boss' || s.node.kind === 'drill') return { ...s, phase: 'end', q: null, clear: true };
  } else if (s.phase !== 'rested') return s;
  const t = { ...s, step: s.step + 1, q: null, node: null };
  if (t.step >= B.steps) { const u = { ...t, node: { kind: 'boss', left: B.boss }, phase: 'play', hp: Math.min(t.max, t.hp + (has(B, t, 'prep') ? 1 : 0)) }; return open(B, log, { ...u, q: next(bank, B, log, tick, u, skip) }); }
  return { ...t, phase: 'route', opts: route(bank, B, t) };
}
export function strike(bank, B, log, tick, s, got) { // 공격을 피하며 모은 기록 조각으로 되받아친다. 못 모아도 잃는 것은 없다
  if (s.phase !== 'duel') return s; const foe = Math.max(0, s.foe - Math.max(0, Math.min(B.foe.duel, Math.floor(got) || 0))), t = { ...s, foe }; if (!foe) return { ...t, phase: 'end', node: null, clear: true };
  const u = { ...t, phase: 'play' }; return open(B, log, { ...u, q: next(bank, B, log, tick, u) });
}
export const points = (log) => { const l = log.filter((v) => !v.x); return { got: l.reduce((a, v) => a + v.s, 0), all: l.length }; }; // x는 첨삭으로 평균에서 뺀 판이다. 판마다 100점 만점이고 파견 점수는 평균이다
export const faceOf = (B, star, bond) => (star < 3 ? star + 1 : 4 + B.warm.filter((v) => bondLevel(B, bond) >= v).length); // 통과 창의 표정 1~6. 별 3개부터는 호감도를 본다
export { IDS };
