// 그림자와 싸우는 4인 레이드. 0.1초씩 나아가고, 상태는 저장할 수 있는 값으로만 이루어진다
import { rng } from './rng.js';
import { findSub, owned } from './stage.js';

export const skillOf = (B, m) => B.raid.skills[m], roleOf = (B, m) => B.raid.skills[m].role, ROLES = ['main', 'sub', 'sup', 'tank', 'heal'];
export const lineup = (B, star) => { const l = owned(B, star); return l.length < B.raid.team ? [...l, B.raid.lend] : l; }; // 모든 시대를 바로 연 사람은 셋뿐이라 한 명을 빌려 온다
export function suggest(B, star, keep = []) { // 역할이 겹치지 않게 네 명을 고른다. keep은 이미 고른 사람
  const l = lineup(B, star), out = keep.filter((m) => l.includes(m)).slice(0, B.raid.team);
  for (const r of ['tank', 'heal', 'main', 'sub', 'sup']) if (out.length < B.raid.team && !out.some((m) => roleOf(B, m) === r)) { const m = B.raid.best[r].find((v) => l.includes(v) && !out.includes(v)); if (m) out.push(m); }
  for (const m of l) if (out.length < B.raid.team && !out.includes(m)) out.push(m);
  return out;
}
export const foeOf = (B, s) => B.raid.foes[s.sub], lookOf = (B, s) => { const l = findSub(B, s.sub).foe.parts; return l[Math.min(l.length - 1, s.part)]; }; // 그림자가 둘이면 두 번째 단계부터 모습이 바뀐다
export const maxHp = (B, m) => B.raid.roles[roleOf(B, m)].hp, floor = (B, s) => Math.ceil(foeOf(B, s).hp * (2 - s.part) / 3); // 이 단계가 끝나는 체력
export const coolOf = (B, s, m) => Math.round(skillOf(B, m).cd * B.raid.hz * (s.buf[1] ? 1 - B.raid.buff.haste : 1));
export const alive = (s) => s.team.filter((m) => s.m[m].hp > 0), won = (s) => s.phase === 'end' && s.clear;
const pace = (B, s) => (s.buf[1] === false ? 1 - B.raid.buff.foeFast : 1), rest = (B, s) => Math.round(B.raid.rest[s.part] * B.raid.hz * pace(B, s));

export function newRaid(B, { seed, mate, team, sub, day = 1, calm = false }) {
  const s = { v: 3, seed: seed >>> 0, mate, sub, day, team, calm, phase: 'raid', t: 0, part: 0, clear: false, foe: B.raid.foes[sub].hp, m: Object.fromEntries(team.map((m) => [m, { hp: maxHp(B, m), cd: 0, sh: 0, lock: 0, sum: 0, aid: 0 }])), fx: {}, cast: null, next: 0, beat: B.raid.beat * B.raid.hz, turn: 0, buf: [null, null], fix: null, link: { l: [], t: 0 }, rnd: seed >>> 0, hits: 0, breaks: 0, log: [], best: 0, bond: 0, own: {}, act: [], paid: [] };
  return { ...s, next: rest(B, s) };
}
const copy = (s) => ({ ...s, m: Object.fromEntries(s.team.map((k) => [k, { ...s.m[k] }])), fx: { ...s.fx }, cast: s.cast && { ...s.cast }, buf: [...s.buf], fix: s.fix && { ...s.fix, miss: [...s.fix.miss] }, link: { l: [...s.link.l], t: s.link.t } });
const cure = (B, s, who, n, ev, by) => { const m = s.m[who], v = Math.min(maxHp(B, who) - m.hp, Math.round(n)); if (v <= 0) return; m.hp += v; if (by) s.m[by].aid += v; ev.push(['heal', who, v]); };
function wound(B, s, who, n, ev) { // 동료가 맞는다. 보호막이 먼저 깎인다
  const m = s.m[who], f = s.fx; if (m.hp <= 0) return; let v = Math.max(1, Math.round(n * foeOf(B, s).atk * B.raid.roles[roleOf(B, who)].cut * (s.buf[0] === false ? 1 + B.raid.buff.foeAtk : 1) * (f.guard ? 1 - f.guard[0] : 1) * (1 + Math.max(0, s.t / B.raid.hz - B.raid.fury[0]) * B.raid.fury[1])));
  const got = Math.min(m.sh, v); m.sh -= got; v -= got; m.hp = Math.max(0, m.hp - v); ev.push(['hurt', who, v, got]); if (m.hp <= 0) { m.sh = 0; m.lock = 0; if (f.taunt?.[0] === who) delete f.taunt; ev.push(['down', who]); }
}
const sway = (B, s) => 1 - B.raid.swing + (s.foe * 31 + s.t * 7919) % 1201 / 1200 * 2 * B.raid.swing; // 같은 공격도 피해가 위아래로 6%까지 달라진다. 상태에서 계산하므로 다시 해도 같은 값이다
function deal(B, s, who, n, ev, kind = 'hit') { // 보스가 맞는다. 단계의 끝 체력 밑으로는 내려가지 않는다
  const f = s.fx, v = Math.min(s.foe - (s.part < 2 ? floor(B, s) : 0), Math.max(1, Math.round(n * sway(B, s) * (1 + (f.atk?.[0] ?? 0) + (s.buf[0] ? B.raid.buff.atk : 0)) * (1 + (f.weak?.[0] ?? 0))))); if (v <= 0) return; s.foe -= v; if (who) s.m[who].sum += v; ev.push([kind, who, v]);
}
function shake(B, s, n, ev) { // 기술을 끊는 막대
  const c = s.cast; if (!c?.need) return; c.brk = Math.min(c.need, c.brk + n); if (c.brk < c.need) return; s.cast = null; s.next = rest(B, s) + 20; s.fx.gap = [1, B.raid.daze * B.raid.hz]; s.breaks++; ev.push(['break', c.i]);
}
function turnOver(B, s, ev) { // 한 단계나 싸움이 끝났는지 본다
  if (!alive(s).length) { s.phase = 'end'; s.clear = false; ev.push(['lose']); return; }
  if (s.part < 2 ? s.foe > floor(B, s) : s.foe > 0) return; s.cast = null; s.fx = {}; s.link = { l: [], t: 0 };
  if (s.part === 2) { s.phase = 'end'; s.clear = true; ev.push(['win']); return; }
  s.phase = 'fix'; s.fix = { left: B.raid.fix.sec * B.raid.hz, got: 0, miss: [], bad: 0 }; ev.push(['part', s.part]);
}
const aimAt = (B, s, r) => { const l = alive(s), soft = l.filter((m) => roleOf(B, m) !== 'tank'); return r.pick(soft.length ? soft : l); };
const target = (B, s, r) => { if (s.fx.taunt) return s.fx.taunt[0]; const l = alive(s), t = l.find((m) => roleOf(B, m) === 'tank'); return t && r.next() < 0.6 ? t : r.pick(l); };
export const moveOf = (B, s, i = s.cast?.i) => { const [title, k, shot, need = B.raid.kinds[k].need] = foeOf(B, s).moves[i]; return { ...B.raid.kinds[k], kind: B.raid.kinds[k].n, title, k, shot, need }; };
function smite(B, s, ev) { // 모으던 기술이 터진다
  const c = s.cast, v = moveOf(B, s), hit = (m) => wound(B, s, m, v.dmg, ev); s.cast = null; s.next = rest(B, s); s.hits++;
  let who = c.who; if (v.k === 'aim' && s.fx.taunt) who = s.fx.taunt[0]; if (who && s.m[who].hp <= 0) who = alive(s)[0]; ev.push(['smite', c.i, who]);
  if (v.k === 'sweep' || v.k === 'ult') alive(s).forEach(hit); else { hit(who); if (v.k === 'bind' && s.m[who].hp > 0) { s.m[who].lock = v.lock * B.raid.hz; ev.push(['lock', who]); } }
}
export function step(B, was) { // 0.1초
  if (was.phase === 'fix') { if (was.calm) return { s: was, ev: [] }; const s = copy(was); s.fix.left--; return s.fix.left > 0 ? { s, ev: [] } : { s: sealed(s, false), ev: [['fixed', false]] }; }
  if (was.phase !== 'raid') return { s: was, ev: [] };
  const s = copy(was), ev = [], r = rng(s.rnd), H = B.raid.hz, f = s.fx; s.t++;
  for (const m of s.team) { const v = s.m[m]; if (v.cd > 0) v.cd--; if (v.lock > 0) v.lock--; } if (s.link.t > 0 && --s.link.t === 0) s.link.l = [];
  if (s.t % H === 0) { if (f.dot) deal(B, s, f.dot[2], f.dot[0], ev, 'burn'); if (f.hot) for (const m of alive(s)) cure(B, s, m, maxHp(B, m) * f.hot[0], ev, f.hot[2]); }
  for (const k of Object.keys(f)) if (--f[k][1] <= 0) delete f[k];
  s.team.forEach((m, i) => { // 평타. 힐러는 가장 다친 동료를 조금 회복시킨다
    if (s.m[m].hp <= 0 || (s.t + i * 5) % (2 * H)) return; const R = B.raid.roles[roleOf(B, m)]; if (roleOf(B, m) === 'heal') { const w = low(B, s); if (w) return cure(B, s, w, R.atk, ev, m); } deal(B, s, m, R.atk, ev);
  });
  if (!(f.slow && s.t % 2)) { if (s.cast) { if (--s.cast.t <= 0) smite(B, s, ev); } else { if (--s.beat <= 0) { s.beat = B.raid.beat * H; const w = target(B, s, r); ev.push(['swing', w]); wound(B, s, w, B.raid.blow, ev); } if (--s.next <= 0 && alive(s).length) { // 세 번째 단계는 필살기로 시작한다
    const i = s.part === 2 ? [2, 0, 1][s.turn % 3] : s.turn % (s.part + 1), k = moveOf(B, s, i), sec = Math.round(k.sec * H * (s.calm ? 1.5 : 1) * pace(B, s)); s.turn++; s.cast = { i, t: sec, all: sec, need: k.need, brk: 0, who: ['aim', 'bind'].includes(k.k) ? aimAt(B, s, r) : null }; ev.push(['cast', i]); } } }
  s.rnd = r.state; turnOver(B, s, ev); return { s, ev };
}
const low = (B, s) => alive(s).filter((m) => s.m[m].hp < maxHp(B, m)).sort((a, b) => s.m[a].hp / maxHp(B, a) - s.m[b].hp / maxHp(B, b))[0];
export const ready = (s, who) => s.phase === 'raid' && !!s.m[who] && s.m[who].hp > 0 && !s.m[who].cd && !s.m[who].lock;
export function use(B, was, who) { // 스킬. 6초 안에 다른 동료가 이으면 연계가 쌓이고, 서 있는 모두가 이으면 합동 공격이 나간다
  if (!ready(was, who)) return { s: was, ev: [] }; const s = copy(was), ev = [], k = skillOf(B, who), H = B.raid.hz, f = s.fx, L = s.link;
  if (L.l.includes(who)) L.l = []; L.l.push(who); L.t = B.raid.chain * H; const n = L.l.length, up = 1 + (n - 1) * B.raid.step, gap = f.gap && roleOf(B, who) === 'main'; s.m[who].cd = coolOf(B, s, who); ev.push(['use', who, n, !!gap]); const big = up * (gap ? B.raid.gapUp : 1);
  for (const [op, v, t] of k.ops) {
    if (op === 'hit') deal(B, s, who, v * big, ev, 'smash'); else if (op === 'slash') { const c = t + (f.weak ? 1 : 0); for (let i = 0; i < c; i++) deal(B, s, who, v * big, ev, 'smash'); }
    else if (op === 'dot') f.dot = [v * up, t * H, who]; else if (op === 'hot') f.hot = [v * up, t * H, who]; else if (['weak', 'atk', 'guard'].includes(op)) f[op] = [Math.max(v, f[op]?.[0] ?? 0), t * H]; else if (op === 'gap') f.gap = [1, Math.max(v * H, f.gap?.[1] ?? 0)]; else if (op === 'slow') f.slow = [1, v * H]; else if (op === 'taunt') f.taunt = [who, v * H];
    else if (op === 'ward') s.m[who].sh = Math.max(s.m[who].sh, Math.round(v * up)); else if (op === 'shield') for (const m of alive(s)) s.m[m].sh = Math.max(s.m[m].sh, Math.round(v * up));
    else if (op === 'heal') for (const m of alive(s)) cure(B, s, m, maxHp(B, m) * v * up, ev, who);
    else if (op === 'mend') { const d = s.team.find((m) => s.m[m].hp <= 0), w = d ?? low(B, s); if (d) ev.push(['wake', d]); if (w) cure(B, s, w, maxHp(B, w) * v * up, ev, who); }
    else if (op === 'clean') for (const m of s.team) s.m[m].lock = 0; else if (op === 'rush') for (const m of s.team) if (m !== who) s.m[m].cd = Math.max(0, s.m[m].cd - v * H);
    else if (op === 'echo') { const m = alive(s).filter((v2) => v2 !== who).sort((a, b) => s.m[b].cd - s.m[a].cd)[0]; if (m && s.m[m].cd) { s.m[m].cd = 0; ev.push(['fresh', m]); } }
  }
  shake(B, s, Math.round(k.brk * up), ev); const all = alive(s); if (all.length >= 3 && all.every((m) => L.l.includes(m))) { s.link = { l: [], t: 0 }; ev.push(['blast', [...all]]); deal(B, s, who, B.raid.blast, ev, 'smash'); shake(B, s, B.raid.blastBrk, ev); }
  turnOver(B, s, ev); return { s, ev };
}
// 단계 사이의 기록 복원. order는 네 사건을 일어난 순서대로, fill은 빈칸 셋을 채운다
export function record(B, s, part = s.part) {
  const d = foeOf(B, s).fix[part], r = rng(s.seed + part * 97 + 11); if (d.kind === 'order') { const pick = r.shuffle(d.l.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b), mix = r.shuffle(pick); return { ...d, part, pieces: mix.map((i) => ({ t: d.l[i][1], y: d.l[i][2] })), key: pick.map((i) => mix.indexOf(i)) }; }
  const key = [...d.s.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]), mix = r.shuffle([...key, ...d.x]); return { ...d, part, pieces: mix.map((t) => ({ t })), key: key.map((t) => mix.indexOf(t)), text: d.s.split(/\{[^}]+\}/) };
}
const sealed = (s, ok) => ({ ...s, phase: 'fixed', buf: s.buf.map((v, i) => (i === s.part ? ok : v)) });
export function place(B, was, i) { // 조각 하나를 붙인다. 틀리면 시간이 줄고 그 자리에서는 같은 조각을 다시 누를 수 없다
  if (was.phase !== 'fix') return { s: was, ok: null }; const x = record(B, was), s = copy(was), f = s.fix; if (!Number.isInteger(i) || !x.pieces[i] || x.key.slice(0, f.got).includes(i) || f.miss.includes(i)) return { s: was, ok: null };
  if (x.key[f.got] === i) { f.got++; f.miss = []; return { s: f.got === x.key.length ? sealed(s, true) : s, ok: true }; }
  f.miss.push(i); f.bad++; f.left = Math.max(0, f.left - B.raid.fix.miss * B.raid.hz); return { s: f.left ? s : sealed(s, false), ok: false };
}
export function onward(B, was) { // 다음 단계. 쓰러진 동료가 일어나고 모두 조금 회복한다
  if (was.phase !== 'fixed') return was; const s = copy(was); s.part++; s.phase = 'raid'; s.fix = null; s.turn = 0; s.t = 0; s.beat = B.raid.beat * B.raid.hz; s.next = s.part === 2 ? 40 : rest(B, s);
  for (const m of s.team) { const v = s.m[m], M = maxHp(B, m); v.hp = v.hp > 0 ? Math.min(M, v.hp + Math.round(M * B.raid.rally)) : Math.round(M * B.raid.wake); v.lock = 0; v.cd = 0; } return s;
}
export function cleanRaid(B, r) { // 저장값 검사. 하나라도 이상하면 버린다
  const int = (v, hi) => Number.isInteger(v) && v >= 0 && v <= hi, R = B.raid.foes[r?.sub]; if (!r || r.v !== 3 || !R || !['raid', 'fix', 'fixed'].includes(r.phase) || !Array.isArray(r.team) || r.team.length !== B.raid.team || new Set(r.team).size !== r.team.length || !r.team.every((m) => Object.hasOwn(B.skill, m)) || r.team[0] !== r.mate) return null;
  if (!int(r.seed, 2 ** 32) || !int(r.rnd, 2 ** 32) || !int(r.day, 1e5) || !int(r.t, 1e6) || !int(r.part, r.phase === 'raid' ? 2 : 1) || !int(r.foe, R.hp) || !r.foe || !int(r.next, 1e3) || !int(r.beat, 1e3) || !int(r.turn, 1e4) || !int(r.hits, 1e4) || !int(r.breaks, 1e4) || typeof r.calm !== 'boolean') return null;
  if (r.foe > Math.ceil(R.hp * (3 - r.part) / 3) || (r.phase === 'raid' ? r.foe <= (r.part < 2 ? floor(B, r) : 0) : r.foe !== floor(B, r))) return null;
  if (!r.team.every((m) => { const v = r.m?.[m]; return v && int(v.hp, maxHp(B, m)) && int(v.cd, 300) && int(v.sh, 1e6) && int(v.lock, 300) && int(v.sum, 1e9) && int(v.aid, 1e9); }) || !r.team.some((m) => r.m[m].hp)) return null;
  const F = r.fx && typeof r.fx === 'object' ? r.fx : null, num = (v) => Number.isFinite(v) && v >= 0 && v <= 1e6; if (!F || !Object.entries(F).every(([k, v]) => ['weak', 'gap', 'dot', 'slow', 'atk', 'guard', 'hot', 'taunt'].includes(k) && Array.isArray(v) && (k === 'taunt' ? r.team.includes(v[0]) : num(v[0])) && int(v[1], 300) && (!['dot', 'hot'].includes(k) || r.team.includes(v[2])))) return null;
  const c = r.cast; if (c !== null && (!c || r.phase !== 'raid' || !int(c.i, 2) || !int(c.t, 300) || !int(c.all, 300) || !int(c.need, 200) || !int(c.brk, 200) || (['aim', 'bind'].includes(R.moves[c.i][1]) ? !r.team.includes(c.who) : c.who !== null))) return null;
  if (!Array.isArray(r.buf) || r.buf.length !== 2 || !r.buf.every((v, i) => (i < r.part || (i === r.part && r.phase === 'fixed') ? typeof v === 'boolean' : v === null))) return null;
  if (!Array.isArray(r.link?.l) || !r.link.l.every((m) => r.team.includes(m)) || !int(r.link.t, 300)) return null; const x = r.fix; if (r.phase === 'raid' ? x !== null : !x || !int(x.left, B.raid.fix.sec * B.raid.hz) || !int(x.got, 4) || !int(x.bad, 99) || !Array.isArray(x.miss) || !x.miss.every((v) => int(v, 5))) return null;
  const { v, seed, mate, sub, day, team, calm, phase, t, part, foe, m, fx, cast, next, beat, turn, buf, fix, link, rnd, hits, breaks } = r; return JSON.parse(JSON.stringify({ v, seed, mate, sub, day, team, calm, phase, t, part, clear: false, foe, m: Object.fromEntries(team.map((k) => [k, m[k]])), fx, cast, next, beat, turn, buf, fix, link, rnd, hits, breaks, log: [], best: 0, bond: 0, own: {}, act: [], paid: [] }));
}
export function advice(B, s) { // 지금 누르면 좋은 동료. 단추를 밝게 해 처음 하는 사람에게 알려 준다
  if (s.phase !== 'raid') return []; const on = s.team.filter((m) => ready(s, m)), has = (m, ...l) => skillOf(B, m).ops.some(([o]) => l.includes(o)), hurt = alive(s).some((m) => s.m[m].hp / maxHp(B, m) < 0.5) || s.team.some((m) => !s.m[m].hp), c = s.cast && moveOf(B, s);
  return on.filter((m) => (c?.need && c.need > s.cast.brk) || (c?.k === 'aim' && has(m, 'taunt') && !s.fx.taunt) || (c?.k === 'sweep' && has(m, 'guard', 'shield')) || (hurt && has(m, 'heal', 'mend', 'hot')) || (s.fx.gap && roleOf(B, m) === 'main') || (has(m, 'clean') && s.team.some((v) => s.m[v].lock)));
}
