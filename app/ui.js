export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const keyed = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<mark>$1</mark>'); // 핵심어 강조
export const live = (t) => { $('#live').textContent = t; };
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const ln = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const I = {
  back: `<path d="M15 5l-7 7 7 7" ${ln}/>`, menu: `<path d="M4 7h16M4 12h16M4 17h10" ${ln}/>`, close: `<path d="M6 6l12 12M18 6L6 18" ${ln}/>`, ok: `<path d="M5 13l5 5 9-11" ${ln}/>`, no: `<path d="M6 6l12 12M18 6L6 18" ${ln}/>`,
  book: `<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11" ${ln}/>`, redo: `<path d="M5 12a7 7 0 1 1 2 5M5 18v-5h5" ${ln}/>`, people: `<circle cx="9" cy="8" r="3.500" ${ln}/><path d="M3 20c0-5 12-5 12 0M16 5a3.500 3.500 0 0 1 0 6.500M18 15c2 .6 3 2 3 5" ${ln}/>`,
  chart: `<path d="M5 20V11M12 20V5M19 20v-6" ${ln}/>`, gear: `<path d="M4 7h9M17 7h3M4 17h3M11 17h9" ${ln}/><circle cx="15" cy="7" r="2.200" ${ln}/><circle cx="9" cy="17" r="2.200" ${ln}/>`, bulb: `<path d="M9 18h6M10 21h4M8.500 15C5 12 6 4 12 4s7 8 3.500 11z" ${ln}/>`, lock: `<rect x="5" y="11" width="14" height="9" rx="2" ${ln}/><path d="M8 11V8a4 4 0 0 1 8 0v3" ${ln}/>`,
  up: `<path d="M12 19V5M6 11l6-6 6 6" ${ln}/>`, down: `<path d="M12 5v14M6 13l6 6 6-6" ${ln}/>`, left: `<path d="M19 12H5M11 6l-6 6 6 6" ${ln}/>`, right: `<path d="M5 12h14M13 6l6 6-6 6" ${ln}/>`,
  heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z" fill="currentColor"/>', star: '<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z" fill="currentColor"/>', cup: `<path d="M5 9h12v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 10h2a2 2 0 0 1 0 5h-2M9 3v3M13 3v3" ${ln}/>`, alert: `<path d="M12 4l9 16H3zM12 10v5M12 17.500v.1" ${ln}/>`,
  home: `<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6" ${ln}/>`, save: `<path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" ${ln}/>`, flag: `<path d="M6 21V4h12l-3 4 3 4H6" ${ln}/>`, play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>', link: `<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" ${ln}/>`,
  veil: `<path d="M9 18h6M10 21h4M8.500 15C5 12 6 4 12 4s7 8 3.500 11z" ${ln}/>`, cut: `<path d="M4 6h10M4 12h7M4 18h5M14 13l6 6M20 13l-6 6" ${ln}/>`, guard: `<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" ${ln}/>`, retry: `<path d="M5 12a7 7 0 1 1 2 5M5 18v-5h5" ${ln}/>`, swap: `<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4" ${ln}/>`, heal: `<path d="M12 5v14M5 12h14" ${ln}/>`,
  fact: `<path d="M5 3h14v18H5zM8 8h8M8 12h8M8 16h5" ${ln}/>`, saryo: `<path d="M7 4h10v16H7zM4 4h3v16H4zM17 4h3v16h-3zM10 8h4M10 12h4" ${ln}/>`, name: `<path d="M4 7h16v10H4zM8 12h8" ${ln}/>`, bogi: `<path d="M4 4h16v16H4zM8 9h1M12 9h5M8 15h1M12 15h5" ${ln}/>`,
  relic: `<path d="M9 4h6M10 4v3c-6 2-6 9-1 13h6c5-4 5-11-1-13V4M7 13h10" ${ln}/>`, order: `<path d="M4 6h6v4H4zM9 14h6v4H9zM14 6h6v4h-6zM10 8h4M17 10v4h-2" ${ln}/>`, when: `<path d="M3 14h18M6 11v6M12 11v6M18 11v6M9 9l3-4 3 4" ${ln}/>`, between: `<path d="M4 5v14M20 5v14M8 12h8M10 9l-3 3 3 3M14 9l3 3-3 3" ${ln}/>`, map: `<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z" ${ln}/><circle cx="12" cy="10" r="2" ${ln}/>`, exam: `<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4" ${ln}/>`,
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
export function top(html, first = false) { const t = $('#top'); if (t.hidden) { t.hidden = false; [['home', '홈'], ['back', '뒤로'], ['save', '저장'], ['menu', '메뉴']].forEach(([i, n], k) => { $$('button', t)[k].innerHTML = `${icon(i)}<span>${n}</span>`; }); } $('.tl', t).hidden = first; $('#ttl').innerHTML = html; }
let clock = 0;
export function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(clock); clock = setTimeout(() => { e.hidden = true; }, 3200); }
