// 메인 스토리는 별 기록에 따라 차례로 열린다. 저장값에는 본 장면의 이름만 남긴다
import { tally, stageOpen, foeOpen } from './stage.js';
export const foeTales = (B) => B.foes.flatMap((f) => f.tales); // 그림자가 나타나는 장면과 물리친 뒤의 장면. 겨루기에 붙어 나오므로 due에는 넣지 않는다
export function tellable(B, star, x) { // 이 장면을 볼 수 있는가
  if (x.id === 'start') return true; if (x.id === 'end') return star['6-6'] !== undefined && !!star.b6; const [k, n] = x.id.split(':'); if (k === 'foe') return foeOpen(B, star, Number(n)); if (k === 'won') return !!star[`b${n}`];
  return k === 'open' ? (tally(B, star, Number(n) - 1).pass && stageOpen(B, { ...star, open: false }, Number(n))) || tally(B, star, Number(n)).done > 0 : star[x.id] !== undefined;
}
export const due = (B, S) => B.story.filter((x) => tellable(B, S.star, x) && !S.tale.includes(x.id)); // 볼 수 있는데 아직 안 본 장면
export const told = (S, l) => ({ ...S, tale: [...new Set([...S.tale, ...l.map((x) => x.id)])] });
