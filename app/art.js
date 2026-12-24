// 인물 그림. 몸 한 장 위에 단계별 얼굴과 효과를 겹친다. mood는 1 낯가림, 2 호기심, 3 미소, 4 설렘, 5 윙크, 6 활짝 웃음
import { esc, PACE, still } from './ui.js';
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
// 표정만 교체하므로 원본 몸·머리와 들고 있는 소품은 애니메이션 내내 유지된다.
const faceLayer = (who, n) => {
  const i = cast[who].img, own = `face-${who}-${n}`, alt = skin(who) && skins[own];
  return i.face[n] ? `<image href="assets/${alt ? `skin/${own}` : `cast/${who}-${n}`}.webp" ${at(alt || i.face[n])}/>` : '';
};
export const portrait = (who, { mood = 3, name = '', face = false, cls = 'who' } = {}) => {
  const i = cast[who].img, n = NAMED[mood] ?? mood;
  return `<svg class="${cls}${face ? ' face' : ''}" viewBox="${(face ? FACE : i.box).join(' ')}" preserveAspectRatio="xMidYMax ${face ? 'slice' : 'meet'}" data-mood="${n}" ${name ? `role="img" aria-label="${esc(name)}"` : 'aria-hidden="true"'}><image href="${src(who)}" ${at(baseOf(who))}/><g data-art-face>${faceLayer(who, n)}</g></svg>`;
};
export const chibi = (who) => portrait(who, { cls: 'chibi' });
export function setMood(node, who, mood) {
  const n = NAMED[mood] ?? mood, face = node?.querySelector('[data-art-face]');
  if (!face || node.dataset.mood === String(n)) return;
  // 이미 그려진 복장을 기준으로 표정 파일을 고른다(강제 복장, 옷장 선택도 유지).
  const basePath = node.querySelector('image')?.getAttribute('href') ?? '';
  const own = `face-${who}-${n}`, alt = basePath.includes('assets/skin/') && skins[own], i = cast[who].img;
  face.innerHTML = i.face[n] ? `<image href="assets/${alt ? `skin/${own}` : `cast/${who}-${n}`}.webp" ${at(alt || i.face[n])}/>` : '';
  node.dataset.mood = String(n);
}
const dancing = new WeakMap();
export function stopMotion(node) { dancing.get(node)?.cancel(); dancing.delete(node); }
export function moveChibi(node, frames, ms) {
  if (!node) return;
  stopMotion(node); if (still() || !node.animate) return;
  // translate/rotate/scale은 transform과 다른 속성: 방향 반전과 부모의 이동 경로를 덮지 않는다.
  const a = node.animate(frames, { duration: Math.max(1, ms / PACE), easing: 'linear', fill: 'none' });
  dancing.set(node, a);
  a.finished.catch(() => {}).finally(() => { if (dancing.get(node) === a) dancing.delete(node); });
}
const pose = (offset, y, sx = 1, sy = 1, r = 0, easing = 'ease-in-out') => ({ offset, translate: `0 ${y}%`, scale: `${sx} ${sy}`, rotate: `${r}deg`, easing });
export function reactChibi(node, who, good, grounded = false) {
  setMood(node, who, good ? 6 : 'hurt');
  const held = grounded || node.classList.contains('lift'), z = pose(0, 0), end = pose(1, 0);
  // 달리는 방향과 판정은 부모에 남긴다. 들고 있는 물건은 발을 붙인 채 살짝 받쳐 준다.
  const frames = held ? [z, pose(.25, 0, 1.025, .958, good ? 0 : -2), pose(.53, 0, .99, 1.015, good ? 0 : 1), end]
    : good ? [z, pose(.13, 0, 1.07, .90, 0, 'ease-out'), pose(.33, -13, .975, 1.035, -2, 'ease-in'), pose(.51, 0, 1.055, .93, 0, 'ease-out'), pose(.71, -6, .99, 1.018, 1, 'ease-in'), pose(.86, 0, 1.025, .965), end]
      : [z, pose(.2, -1.5, .99, 1.02, -5), pose(.45, 0, 1.035, .95, 2), pose(.73, 0, 1, 1, -1), end];
  moveChibi(node, frames, held ? 420 : good ? 680 : 440);
}
export function stepChibi(node, duration = 400, small = false) {
  const h = small ? -3 : -6;
  moveChibi(node, [pose(0, 0), pose(.23, h, .99, 1.01, -2), pose(.47, 0, 1.018, .97, 0), pose(.71, h * .72, .99, 1.01, 2), pose(1, 0)], duration);
}
// 두 팔을 머리 위로 든 자세. 뒷머리, 팔, 몸통, 다리, 머리 차례로 겹친다. 머리와 다리는 원래 그림이고 몸통과 팔은 시대의 옷으로 새로 그린다. held는 두 손으로 받친 물건이다
const CUT = ['#232c50', '#efe0b8', '#7a2340', '#33333f', '#232a4a', '#7d754a'], DARK = ['#171d38', '#d2bd8c', '#5c1830', '#24242e', '#161b33', '#625b38'], INK = '#1b1a3a'; let cuts = 0;
const TRIM = [ // 몸통의 깃, 띠, 단추
  (c) => `<path d="M206 294H236V372H206ZM272 294H302V372H272Z" fill="${c}"/><path d="M203 330H305V341H203Z" fill="#fff"/>`, (c) => `<path d="M222 282L268 350H290L238 282ZM286 282L262 318L252 303L268 282Z" fill="${c}"/><path d="M190 344H318V362H190Z" fill="#2f2c5a"/><path d="M270 362h17v36h-17z" fill="#2f2c5a"/>`, (c) => `<path d="M226 282Q254 308 282 282V292Q254 320 226 292Z" fill="${c}"/><circle cx="254" cy="324" r="16" fill="#e0a45a"/><path d="M190 344H318V360H190Z" fill="#d9a441"/><path d="M244 344h20v16h-20z" fill="#fff0b8"/>`,
  (c) => `<path d="M224 282L254 326L284 282H270L254 306L238 282Z" fill="${c}"/><path d="M190 344H318V360H190Z" fill="${c}"/><path d="M264 360h15v38h-15z" fill="${c}"/>`, (c) => `<path d="M230 282H278V292H230Z" fill="${c}"/><path d="M238 300V350M270 300V350" stroke="#e0b24a" stroke-width="8" stroke-dasharray="8 11"/><path d="M190 344H318V358H190Z" fill="#11142a"/><path d="M243 342h22v18h-22z" fill="#e0b24a"/>`, () => `<path d="M232 282L254 306L276 282" fill="none" stroke="${INK}" stroke-width="6"/><path d="M254 306V398" stroke="${INK}" stroke-width="5"/><path d="M214 308H242V332H214ZM266 308H294V332H266Z" fill="#8f8658" stroke="#4d4729" stroke-width="4"/><path d="M190 344H318V362H190Z" fill="#6b4022"/><path d="M243 342h22v22h-22z" fill="#c99a3a"/>`];
export const lift = (who, held = '') => {
  const n = skin(who) ? put(who) : 0, c = CUT[n], d = DARK[n], t = cast[who].color, id = `cut${cuts++}`, [hue, tip, long, L = 236, X = 160, side = 0] = cast[who].hair, both = (o) => `<g>${o}</g><g transform="translate(508 0) scale(-1 1)">${o}</g>`, ln = `stroke="${INK}" stroke-width="7" stroke-linejoin="round"`, pic = `<image href="${src(who)}" ${at(baseOf(who))}`;
  const locks = long ? both(`<path d="M196 200H122L112 262Q104 300 118 330Q100 344 112 372Q130 370 142 356Q152 382 172 384Q190 372 200 340Z" fill="${hue}" ${ln}/><path d="M112 322Q104 344 112 372Q130 370 142 356Q152 382 172 384Q180 378 186 368Q160 362 150 338Q134 350 112 322Z" fill="${tip}"/><path d="M142 250Q132 290 146 322" fill="none" stroke="${tip}" stroke-width="6"/>`) : ''; // 길게 늘어진 뒷머리
  const arm = both(`<path d="M206 340L166 300L132 222V82H172V204L198 256L232 290V340Z" fill="${c}" ${ln}/><path d="M139 92V220L170 294L184 308L150 220V92Z" fill="${d}"/><path d="M128 80H176V102H128Z" fill="${t}" ${ln}/>`);
  const jaw = `M-20 -20H527V236H384Q376 256 350 262Q320 284 254 288Q${X + 34} 282 ${X + 18} 268Q${X} 262 ${X} ${Math.max(L + 24, 248)}Q${X} ${L} ${X - 36} ${L}H-20Z`, coat = 'M218 280H290L306 300L298 348L316 398H192L210 348L202 300Z'; // 머리와 모자는 그대로 두고 턱 아래를 둥글게 자른다. L과 X는 손이나 소품이 시작되는 높이와 자리다
  return `<svg class="chibi lift" viewBox="98 6 310 501" preserveAspectRatio="xMidYMax meet" shape-rendering="crispEdges" data-mood="3" aria-hidden="true"><defs><clipPath id="${id}"><path d="${jaw}"/></clipPath><clipPath id="${id}l"><path d="M190 384H318L332 424L346 448V520H162V${side ? '456H200V384' : '448L176 424'}Z"/></clipPath><clipPath id="${id}b"><path d="${coat}"/></clipPath><clipPath id="${id}n"><path d="M-20 ${L - 12}H254V226H527V320H-20Z"/></clipPath><filter id="${id}o" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="6"/><feComponentTransfer><feFuncR type="linear" slope="0" intercept=".106"/><feFuncG type="linear" slope="0" intercept=".102"/><feFuncB type="linear" slope="0" intercept=".227"/></feComponentTransfer></filter></defs>${locks}${arm}${pic} clip-path="url(#${id}l)"/><g clip-path="url(#${id}b)"><path d="${coat}" fill="${c}"/><path d="M190 280H214L222 348L206 398H190Z" fill="${d}"/>${TRIM[n](t)}</g><path d="${coat}" fill="none" ${ln}/><g clip-path="url(#${id}n)"><g filter="url(#${id}o)">${pic} clip-path="url(#${id})"/></g></g>${pic} clip-path="url(#${id})"/><g data-art-face clip-path="url(#${id})"></g>${held}${both(`<path d="M127 82V46L138 34H166L177 46V82Z" fill="#fff" ${ln}/><path d="M146 38V56M158 38V56" stroke="#b9bfce" stroke-width="5"/>`)}</svg>`;
};
