// 항목 고르기. 처음 보는 것과 틀린 것을 먼저 내고, 한 구역을 다 쓰면 앞 구역을 복습한다
import { fits, PAST } from './games.js';
export const GAP = 20;
export const pool = (bank, zones) => zones.flatMap((z) => bank.byZone.get(z) ?? []);
const weight = (log, tick, q) => { const l = log[q.id]; if (!l) return 4; if (!l[3]) return tick - l[2] >= GAP ? 5 : 0.6; return tick - l[2] < 60 ? 0.25 : Math.min(2, 0.4 + (tick - l[2]) / 120); };
export function pickOne(bank, log, tick, { game, zones, used = [], r, lv = 1 }) {
  const all = pool(bank, zones).filter((q) => !used.includes(q.id) && fits(bank, game, lv, q)); const old = PAST.includes(game), W = (q) => weight(log, tick, q) * (old && bank.past.has(q.id) ? 3 : 1); let w = r.next() * all.reduce((s, q) => s + W(q), 0); // 기출이 있는 항목을 먼저 낸다
  return all.find((q) => (w -= W(q)) < 0) ?? all.at(-1) ?? null;
}
export const stock = (bank, game, zones, lv, used = []) => pool(bank, zones).filter((q) => !used.includes(q.id) && fits(bank, game, lv, q)).length;
export function stars(bank, log, zone) { // 구역의 요약 별: 하나라도 풀면 1, 절반을 맞히면 2, 열에 아홉을 맞히면 3
  const l = bank.byZone.get(zone) ?? [], got = l.filter((q) => log[q.id]).length, ok = l.filter((q) => log[q.id]?.[3]).length; return { all: l.length, got, ok, star: !got ? 0 : ok >= l.length * 0.9 ? 3 : ok >= l.length * 0.5 ? 2 : 1 };
}
