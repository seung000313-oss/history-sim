export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const keyed = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>'); // 핵심어 강조
export const live = (t) => { $('#live').textContent = t; };
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ln = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  suit: `<path d="M9 4l-6 4 2 4 2-1v9h10v-9l2 1 2-4-6-4M9 4l3 6 3-6" ${ln}/>`,
  back: `<path d="M15 5l-7 7 7 7" ${ln}/>`, menu: `<path d="M4 7h16M4 12h16M4 17h10" ${ln}/>`, close: `<path d="M6 6l12 12M18 6L6 18" ${ln}/>`, ok: `<path d="M5 13l5 5 9-11" ${ln}/>`, no: `<path d="M6 6l12 12M18 6L6 18" ${ln}/>`,
  book: `<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" ${ln}/>`, redo: `<path d="M5 12a7 7 0 1 1 2 5M5 18v-5h5" ${ln}/>`, people: `<circle cx="9" cy="8" r="3.500" ${ln}/><path d="M3 20c0-5 12-5 12 0M16 5a3.500 3.500 0 0 1 0 6.500M18 15c2 .6 3 2 3 5" ${ln}/>`,
  chart: `<path d="M5 20V11M12 20V5M19 20v-6" ${ln}/>`, gear: `<path d="M4 7h9M17 7h3M4 17h3M11 17h9" ${ln}/><circle cx="15" cy="7" r="2.200" ${ln}/><circle cx="9" cy="17" r="2.200" ${ln}/>`, bulb: `<path d="M9 18h6M10 21h4M8.500 15C5 12 6 4 12 4s7 8 3.500 11z" ${ln}/>`, lock: `<rect x="5" y="11" width="14" height="9" rx="2" ${ln}/><path d="M8 11V8a4 4 0 0 1 8 0v3" ${ln}/>`,
  up: `<path d="M12 19V5M6 11l6-6 6 6" ${ln}/>`, down: `<path d="M12 5v14M6 13l6 6 6-6" ${ln}/>`, left: `<path d="M19 12H5M11 6l-6 6 6 6" ${ln}/>`, right: `<path d="M5 12h14M13 6l6 6-6 6" ${ln}/>`,
  heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z" fill="currentColor"/>', star: '<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z" fill="currentColor"/>', cup: `<path d="M5 9h12v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 10h2a2 2 0 0 1 0 5h-2M9 3v3M13 3v3" ${ln}/>`, alert: `<path d="M12 4l9 16H3zM12 10v5M12 17.500v.1" ${ln}/>`,
  home: `<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6" ${ln}/>`, save: `<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" ${ln}/>`, flag: `<path d="M6 21V4h12l-3 4 3 4H6" ${ln}/>`, play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', link: `<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" ${ln}/>`,
  veil: `<path d="M9 18h6M10 21h4M8.500 15C5 12 6 4 12 4s7 8 3.500 11z" ${ln}/>`, cut: `<path d="M4 6h10M4 12h7M4 18h5M14 13l6 6M20 13l-6 6" ${ln}/>`, guard: `<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" ${ln}/>`, retry: `<path d="M5 12a7 7 0 1 1 2 5M5 18v-5h5" ${ln}/>`, swap: `<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4" ${ln}/>`, heal: `<path d="M12 5v14M5 12h14" ${ln}/>`,
  flair: '<path d="M12 2l2.200 6.800L21 11l-6.800 2.200L12 20l-2.200-6.800L3 11l6.800-2.200zM19 2l.8 2.200L22 5l-2.200.8L19 8l-.8-2.200L16 5l2.200-.8z" fill="currentColor"/>',
  climb: `<path d="M4 21V9h5v12M9 21v-7h6v7M15 21V4h5v17" ${ln}/>`, crane: `<path d="M4 21V4h15M8 4v17M19 4v7M16 11h6l-1 5h-4z" ${ln}/>`, arrow: `<path d="M4 20L20 4M14 4h6v6M4 15v5h5" ${ln}/>`, gate: `<path d="M3 9l9-5 9 5M5 9v11h14V9M9 20v-6a3 3 0 0 1 6 0v6" ${ln}/>`, catch: `<path d="M12 3v9M8 9l4 4 4-4M4 15q8 8 16 0" ${ln}/>`, belt: `<path d="M3 13h18l-3 7H6zM12 13V4l6 6h-6" ${ln}/>`, patrol: `<path d="M7 4h8l3 3v13H7zM10 10h5M10 14h5" ${ln}/>`, stone: `<path d="M3 18h6v3H3zM9 11h6v3H9zM15 4h6v3h-6z" ${ln}/>`, guest: `<path d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 21c0-8 14-8 14 0M20 4v4M20 11v.1" ${ln}/>`, wire: `<path d="M4 6h4c8 0 0 12 8 12h4M4 18h3M17 6h3" ${ln}/>`, letters: `<path d="M4 5h7v7H4zM13 12h7v7h-7zM6 8h3M15 15h3" ${ln}/>`, radio: `<path d="M4 6h16v11H9l-5 4zM8 10h8M8 13h5" ${ln}/>`, flash: `<path d="M9 9h6l2 9H7zM12 9V5M9 5h6M12 12v3" ${ln}/>`, recall: `<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM16 15v2M16 20v.1" ${ln}/>`, gauge: `<path d="M4 18a8 8 0 1 1 16 0zM12 18l4-6" ${ln}/>`, safe: `<path d="M5 10h14v10H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3" ${ln}/>`, pipe: `<path d="M3 8h8v8h10M3 4h12v8h6" ${ln}/>`, cipher: `<path d="M4 9h16M4 15h16M9 4L7 20M17 4l-2 16" ${ln}/>`, cross: `<path d="M9 3h6v18H9zM3 9h18v6H3z" ${ln}/>`, slot: `<path d="M4 5h16M4 19h16M7 5v14M17 5v14M12 9v6" ${ln}/>`, dig: `<path d="M14 4l6 6-3 3-6-6zM12 9l-8 8v3h3l8-8" ${ln}/>`, flip: `<path d="M4 6h9v13H4zM11 6l2-2h7v13h-7" ${ln}/>`, scale: `<path d="M12 4v16M7 20h10M4 8h16M4 8l-2 6h5zM20 8l-2 6h4z" ${ln}/>`, pot: `<path d="M8 4h8l-1 4c6 4 4 12 0 12H9C5 20 3 12 9 8zM12 8l-2 5 4 3" ${ln}/>`, search: `<path d="M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15 15l5 5" ${ln}/>`, year: `<path d="M4 18a8 8 0 0 1 16 0zM12 18V7M2 21h20" ${ln}/>`, tower: `<path d="M7 21v-6h10v6M5 15h14M9 15V9h6v6M7 9h10M12 9V3" ${ln}/>`, twenty: `<path d="M7 4h11v16H7M4 4h3v4H4zM10 9h5M10 13h5M18 20h3v-4" ${ln}/>`,
  fire: `<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2.500-6 1.500 1 2 2 2 3 1-2 1.500-5 1.500-8z" ${ln}/>`, map: `<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z" ${ln}/><circle cx="12" cy="10" r="2" ${ln}/>`, fact: `<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5" ${ln}/>`,
  sync: `<path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5" ${ln}/>`,
};
export const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[n]}</svg>`;
export const stars = (n) => `<span class="st" role="img" aria-label="별 3개 중 ${n}개">${[1, 2, 3].map((i) => icon('star', i <= n ? 'on' : '')).join('')}</span>`;

const Q = new URLSearchParams(location.search);
export const PACE = Math.max(1, Math.min(20, Number(Q.get('pace')) || 1)), SEED = Q.has('seed') ? Number(Q.get('seed')) >>> 0 : null;
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// 시계는 하나만 둔다. 화면이 가려지면 멈춘다
const loops = new Set(); let last = 0;
export const loop = (fn) => { loops.add(fn); return () => loops.delete(fn); };
export const loopCount = () => loops.size;
requestAnimationFrame(function tick(t) { const dt = Math.min(0.05, (t - last) / 1000) * PACE; last = t; if (!document.hidden) for (const f of [...loops]) if (loops.has(f)) f(dt); requestAnimationFrame(tick); });
export function anim(node, frames, ms, opt = {}) { // 움직임. 끝나면 이어서 진행한다
  if (!node?.animate) return Promise.resolve();
  return node.animate(frames, { duration: Math.max(1, (still() ? 1 : ms) / PACE), easing: 'ease-out', fill: 'forwards', ...opt }).finished.catch(() => {});
}
// 상단 막대. 어느 화면에서나 같은 자리에 있다
export function top(html, first = false) { const t = $('#top'); if (t.hidden) { t.hidden = false; [['home', '홈'], ['back', '뒤로'], ['save', '저장'], ['menu', '메뉴']].forEach(([i, n], k) => { $$('button', t)[k].innerHTML = `${icon(i)}<span>${n}</span>`; }); } $('.tl', t).hidden = first; const vl = $('.vil', t); if (vl) { if (!vl.innerHTML) vl.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20V11l5-4 5 4v9M12 20v-6l5-4 5 4v6M2 20h20M5.5 20v-4h3v4M15.5 20v-3h3v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>마을로</span>'; vl.setAttribute('aria-label', '학습 게임 마을로'); vl.hidden = !first; } $('#ttl').innerHTML = html; }
let clock = 0;
export function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(clock); clock = setTimeout(() => { e.hidden = true; }, 3200); }
