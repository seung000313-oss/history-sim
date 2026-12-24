// 인물 그림. 몸 한 장 위에 단계별 얼굴과 효과를 겹친다. mood는 1 낯가림, 2 호기심, 3 미소, 4 설렘, 5 윙크, 6 활짝 웃음
import { esc } from './ui.js';
let cast = {}, skins = {}, era = 0, forced = false, worn = () => ({});
const NAMED = { hurt: 1, hint: 2, calm: 3, happy: 5 }, FACE = [146, 66, 218, 218];
export const setCast = (c, s = {}) => { cast = c; skins = s; };
export const eraNow = () => era;
export const setEra = (n) => { era = n; }; // 스테이지 화면에서 입을 옷. 0이면 원래 근무복
export const setWorn = (f) => { worn = f; }; // 옷장에서 고른 옷을 읽는 함수
export const dress = (n, fn) => { const was = [era, forced]; era = n; forced = true; try { return fn(); } finally { [era, forced] = was; } }; // 한 장면만 정한 시대의 옷을 입힌다. 옷장에서 고른 옷보다 앞선다
const put = (who) => (forced ? era : worn()[who] ?? era), skin = (who) => skins[`s${put(who)}-${who}`]; // 옷장에서 고른 옷, 없으면 지금 시대의 옷, 그것도 없으면 근무복
export const src = (who) => (skin(who) ? `assets/skin/s${put(who)}-${who}.webp` : `assets/cast/${who}.webp`);
export const baseOf = (who) => skin(who) ?? cast[who].img.base;
const at = ([x, y, w, h]) => `x="${x}" y="${y}" width="${w}" height="${h}"`;
export const portrait = (who, { mood = 3, name = '', face = false, cls = 'who' } = {}) => {
  const i = cast[who].img, n = NAMED[mood] ?? mood, own = `face-${who}-${n}`, alt = skin(who) && skins[own]; // 복장에서는 소품 자국을 지운 표정이 있으면 그것을 쓴다
  return `<svg class="${cls}${face ? ' face' : ''}" viewBox="${(face ? FACE : i.box).join(' ')}" preserveAspectRatio="xMidYMax ${face ? 'slice' : 'meet'}" data-mood="${n}" ${name ? `role="img" aria-label="${esc(name)}"` : 'aria-hidden="true"'}><image href="${src(who)}" ${at(baseOf(who))}/>${i.face[n] ? `<image href="assets/${alt ? `skin/${own}` : `cast/${who}-${n}`}.webp" ${at(alt || i.face[n])}/>` : ''}</svg>`;
};
export const chibi = (who) => portrait(who, { cls: 'chibi' });
