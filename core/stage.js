// 스테이지, 별, 새 동료. 별은 스테이지마다 따로 남고 가장 좋았던 기록만 쓴다
import { gains } from './bond.js';
import { points } from './run.js';
const foeOf = (B, id) => B.foes.find((f) => f.id === id), siege = (B, id) => { const f = foeOf(B, id), st = f && B.stages[f.stage - 1]; return f ? { id, name: f.name, foe: f, games: st.games, boss: st.boss, q: 1, zones: [...new Set(st.subs.flatMap((u) => u.zones))].filter((z) => z[0] === String(st.id)), team: st.subs.at(-1).team, stage: st.id, i: st.subs.length, lv: st.id } : null; }; // 그림자와 겨루는 자리는 그 시대의 모든 구역에서 문제를 낸다
export const findSub = (B, id) => { if (/^b\d$/.test(id)) return siege(B, id); for (const st of B.stages) { const i = st.subs.findIndex((u) => u.id === id); if (i >= 0) return { games: st.games, boss: st.boss, q: B.q, ...st.subs[i], stage: st.id, i, lv: st.id }; } return null; };
export const inField = (field, topic) => topic.some((t) => field.includes(t));
export const score = (got, all) => Math.round(got / Math.max(1, all) * 100); // 판 점수의 평균
export const starOf = (B, got, all) => [B.star.one, B.star.two, B.star.three].filter((v) => score(got, all) >= v * 100).length; // 60점 3급, 70점 2급, 80점 1급
export function tally(B, star, stage) { const l = B.stages.find((s) => s.id === stage).subs.map((u) => star[u.id]); return { sum: l.reduce((a, b) => a + (b ?? 0), 0), done: l.filter((v) => v !== undefined).length, bare: l.filter((v) => !v).length, pass: l.every((v) => v >= 1) && l.reduce((a, b) => a + (b ?? 0), 0) >= B.star.pass }; }
export const stageOpen = (B, star, stage) => stage <= (star.old ?? 1) || star.open === true || (stageOpen(B, star, stage - 1) && tally(B, star, stage - 1).pass && !!star[`b${stage - 1}`]); // 별을 모으고 그림자를 물리쳐야 열린다. old는 그림자가 생기기 전에 이미 열어 둔 시대
export const foeOpen = (B, star, stage) => star.open === true || (stageOpen(B, star, stage) && tally(B, star, stage).pass);
export const partOf = (foe, hp) => foe.parts[Math.min(foe.parts.length - 1, Math.floor((100 - Math.max(1, hp)) / 100 * foe.parts.length))]; // 그림자가 둘이면 체력이 반으로 줄 때 모습이 바뀐다
export function subOpen(B, star, id) { const u = findSub(B, id); if (u?.foe) return foeOpen(B, star, u.stage); return !!u && stageOpen(B, star, u.stage) && (u.i === 0 || star.open === true || star[`${u.stage}-${u.i}`] !== undefined); }
export const BASE = ['red', 'blue', 'yellow'];
export const owned = (B, star) => [...BASE, ...B.stages.flatMap((st) => st.subs.filter((u) => u.mate && star[u.id] !== undefined).map((u) => u.mate))];
export const crewSize = (B, star, u) => Math.min(u.team, owned(B, star).length); // 모든 시대를 열어 둔 사람은 동료가 모자랄 수 있다
export function nextSub(B, star) { // 이어서 할 곳. 새 곳이 없으면 별이 가장 적은 곳을 고른다
  for (const st of B.stages) { if (star.open !== true && !stageOpen(B, star, st.id)) break; const fresh = st.subs.find((u) => star[u.id] === undefined); if (fresh) return fresh.id; if (!tally(B, star, st.id).pass) return [...st.subs].sort((a, b) => star[a.id] - star[b.id])[0].id; if (!star[`b${st.id}`] && !stageOpen(B, star, st.id + 1)) return `b${st.id}`; }
  const all = B.stages.filter((st) => stageOpen(B, star, st.id)).flatMap((st) => st.subs); return all.sort((a, b) => star[a.id] - star[b.id])[0].id;
}
// 옷장. 별 하나로 옷 한 벌을 고른다. 별은 줄지 않고, 고른 벌 수만 센다. 옷 이름은 '시대-인물'이고 0은 근무복이다
export const ERAS = 5, starSum = (B, star) => B.stages.flatMap((st) => st.subs).reduce((a, u) => a + (star[u.id] ?? 0), 0);
export const spare = (B, S) => Math.max(0, starSum(B, S.star) - S.suits.length);
export const hasSuit = (S, who, n) => n === 0 || S.suits.includes(`${n}-${who}`);
export const suitOpen = (B, star, n) => tally(B, star, n).sum > 0; // 그 시대에서 별을 하나라도 받아야 고를 수 있다
export function wear(B, S, who, n) { // n이 null이면 시대에 맞춰 저절로 갈아입는다
  if (!owned(B, S.star).includes(who)) return S; const w = { ...S.wear }; if (n === null) { delete w[who]; return { ...S, wear: w }; } return hasSuit(S, who, n) ? { ...S, wear: { ...w, [who]: n } } : S;
}
export function takeSuit(B, S, who, n) { // 옷을 받아 바로 입는다
  if (!Number.isInteger(n) || n < 1 || n > ERAS || hasSuit(S, who, n) || !spare(B, S) || !suitOpen(B, S.star, n) || !owned(B, S.star).includes(who)) return S; return wear(B, { ...S, suits: [...S.suits, `${n}-${who}`] }, who, n);
}
export const pairOf = (B, team) => B.pairs.find(([a, b]) => team.includes(a) && team.includes(b)) ?? null;
export function settle(B, S, run) { // 끝난 근무를 저장값에 옮기고 무엇이 달라졌는지 알려 준다
  const team = run.team ?? [run.mate], ok = run.log.filter((l) => l.s >= B.ok).length, all = run.log.length, p = points(run.log), drill = !!run.concept, u = run.sub ? findSub(B, run.sub) : null;
  const n = { ...S, best: Math.max(S.best, run.best), day: S.day + (drill ? 0 : 1), clears: S.clears + (!drill && run.clear ? 1 : 0), run: null, draft: null }, ev = { ok, all, pts: p, score: score(p.got, p.all), team, star: null, was: null, mate: null, passed: false, foe: null };
  const pay = (star, was) => { ev.gain = gains(B, run, star, was); n.bond = { ...S.bond }; for (const m of team) n.bond[m] = (S.bond[m] ?? 0) + ev.gain[m]; };
  if (!u) { pay(null); return { S: n, ev }; }
  if (u.foe) { const was = S.star[u.id]; ev.foe = { win: run.clear, first: run.clear && !was }; if (run.clear) n.star = { ...S.star, [u.id]: 1 }; pay(run.clear ? 3 : null, was ? 3 : undefined); return { S: n, ev }; }
  if (run.clear) {
    ev.star = starOf(B, p.got, p.all); ev.was = S.star[u.id] ?? null; n.star = { ...S.star, [u.id]: Math.max(ev.was ?? 0, ev.star) };
    if (u.mate && ev.was === null) ev.mate = u.mate; ev.cloth = starSum(B, n.star) - starSum(B, S.star); ev.passed = !tally(B, S.star, u.stage).pass && tally(B, n.star, u.stage).pass;
  }
  pay(ev.star, S.star[u.id]); return { S: n, ev };
}
