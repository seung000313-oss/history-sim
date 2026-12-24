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
// 두 팔을 머리 위로 든 자세. 원래 그림의 머리와 다리만 쓰고 몸통과 팔은 시대의 옷감 색으로 새로 그린다. held는 두 손으로 받친 물건이다
const CUT = ['#232c50', '#efe0b8', '#7a2340', '#3a3a4c', '#232a4a', '#857d4c'], INK = '#1b1a3a'; let cuts = 0;
const TRIM = [(c) => `<path d="M206 290H238V366H206ZM270 290H302V366H270Z" fill="${c}"/><path d="M206 328H302V340H206Z" fill="#fff"/><path d="M202 366H306V382H202Z" fill="#11142a"/>`, (c) => `<path d="M206 290L258 348H302V336H270L228 290ZM202 366H306V386H202Z" fill="${c}"/>`, () => '<circle cx="254" cy="332" r="24" fill="#e0a45a"/><path d="M202 366H306V384H202Z" fill="#d9a441"/>', (c) => `<path d="M216 290L254 344L292 290H272L254 318L236 290ZM202 364H306V382H202Z" fill="${c}"/>`, () => '<path d="M234 296V360M274 296V360" stroke="#e0b24a" stroke-width="9" stroke-dasharray="9 12"/><path d="M202 366H306V382H202Z" fill="#11142a"/>', () => `<path d="M254 292V366" stroke="${INK}" stroke-width="5"/><path d="M212 312H240V336H212ZM268 312H296V336H268Z" fill="#6a6338"/><path d="M202 364H306V384H202Z" fill="#6b4022"/>`];
export const lift = (who, held = '') => {
  const n = skin(who) ? put(who) : 0, c = CUT[n], t = cast[who].color, id = `cut${cuts++}`, both = (d) => `<g>${d}</g><g transform="translate(507 0) scale(-1 1)">${d}</g>`, ln = `stroke="${INK}" stroke-width="7"`;
  return `<svg class="chibi lift" viewBox="98 6 310 501" preserveAspectRatio="xMidYMax meet" shape-rendering="crispEdges" aria-hidden="true"><clipPath id="${id}"><path d="M60 -10H450V140L378 170V190L344 262L306 292V388H322V520H186V388H202V292L163 262L129 190V170L60 140Z"/></clipPath><image href="${src(who)}" ${at(baseOf(who))} clip-path="url(#${id})"/>${both(`<path d="M202 336L160 290L128 214V78H164V200L188 250L226 288V336Z" fill="${c}" ${ln}/><path d="M125 78H169V98H125Z" fill="${t}" stroke="${INK}" stroke-width="6"/>`)}<path d="M202 288H306V388H202Z" fill="${c}" ${ln}/>${TRIM[n](t)}${held}${both(`<path d="M124 78V44L134 34H162L170 44V78Z" fill="#fff" ${ln}/><path d="M146 38V56" stroke="#b9bfce" stroke-width="5"/>`)}</svg>`;
};
