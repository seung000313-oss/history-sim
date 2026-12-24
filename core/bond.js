// 호감도. 함께 끝낸 근무, 별, 담당 문제, 기술, 다시 맞힌 문제로 쌓인다. 틀려도 깎지 않는다
import { fields } from './run.js';
const crew = (s) => s.team ?? [s.mate];
export const bondLevel = (B, n, at = B.bond) => at.filter((b) => n >= b).length;
export function earn(bank, B, s, mend) { // 맞힌 문제 하나. 담당과 기술은 그 인물만, 전에 틀린 문제는 모두가 받는다
  const G = B.gain, own = { ...s.own }, mine = fields(bank, B, s), fresh = (s.act ?? []).filter((m) => !(s.paid ?? []).includes(m));
  for (const m of crew(s)) { const v = (mine.includes(m) ? G.field : 0) + (fresh.includes(m) ? G.skill : 0); if (v) own[m] = (own[m] ?? 0) + v; }
  return { own, paid: [...(s.paid ?? []), ...fresh], bond: s.bond + (mend ? G.mend : 0) };
}
export function gains(B, run, star, was) { // 근무가 끝났을 때 인물마다 받는 점수. 이미 통과한 구역은 별 기록을 넘겨야 다 받는다
  const G = B.gain, base = star === null ? 0 : G.clear + G.star * star, rate = run.concept || (was != null && !(star > was)) ? G.again : 1;
  return Object.fromEntries(crew(run).map((m) => [m, Math.ceil((base + run.bond + (run.own?.[m] ?? 0)) * rate)]));
}
