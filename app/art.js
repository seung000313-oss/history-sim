// 인물 그림. 몸 한 장 위에 단계별 얼굴과 효과를 겹친다. mood는 1 낯가림, 2 호기심, 3 미소, 4 설렘, 5 윙크, 6 활짝 웃음
import { esc } from './ui.js';
let cast = {}, skins = {}, era = 0;
const NAMED = { hurt: 1, hint: 2, calm: 3, happy: 5 }, FACE = [146, 66, 218, 218];
export const setCast = (c, s = {}) => { cast = c; skins = s; };
export const eraNow = () => era;
export const setEra = (n) => { era = n; }; // 스테이지 화면에서 입을 옷. 0이면 원래 근무복
export const dress = (n, fn) => { const was = era; era = n; try { return fn(); } finally { era = was; } }; // 한 장면만 다른 시대의 옷을 입힌다
const skin = (who) => skins[`s${era}-${who}`]; // 시대 복장이 없는 인물은 원래 근무복을 입는다
export const src = (who) => (skin(who) ? `assets/skin/s${era}-${who}.webp` : `assets/cast/${who}.webp`);
export const baseOf = (who) => skin(who) ?? cast[who].img.base;
const at = ([x, y, w, h]) => `x="${x}" y="${y}" width="${w}" height="${h}"`;
export const portrait = (who, { mood = 3, name = '', face = false, cls = 'who' } = {}) => {
  const i = cast[who].img, n = NAMED[mood] ?? mood, own = `face-${who}-${n}`, alt = skin(who) && skins[own]; // 복장에서는 소품 자국을 지운 표정이 있으면 그것을 쓴다
  return `<svg class="${cls}${face ? ' face' : ''}" viewBox="${(face ? FACE : i.box).join(' ')}" preserveAspectRatio="xMidYMax ${face ? 'slice' : 'meet'}" data-mood="${n}" ${name ? `role="img" aria-label="${esc(name)}"` : 'aria-hidden="true"'}><image href="${src(who)}" ${at(baseOf(who))}/>${i.face[n] ? `<image href="assets/${alt ? `skin/${own}` : `cast/${who}-${n}`}.webp" ${at(alt || i.face[n])}/>` : ''}</svg>`;
};
export const chibi = (who) => portrait(who, { cls: 'chibi' });
