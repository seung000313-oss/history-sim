// 연출 모음. 알갱이, 화이트아웃, 화면 흔들림, 히트스톱, 층이 나뉜 배경을 놀이와 이야기가 함께 쓴다
import { anim, el, loop, still } from './ui.js';
import { pixel } from './scene.js';
import { layers } from './backs.js';
export const quake = (e, px = 6, ms = 260) => { if (e && !still()) anim(e, [1, -0.8, 0.6, -0.4, 0.2, 0].map((k) => ({ transform: `translate(${k * px}px,${k * px * -0.45}px)` })), ms, { fill: 'none', easing: 'linear' }); };
export function flash(root, { color = '#fff', times = 1, top = 0.85 } = {}) { // 화이트아웃. 눈이 부시지 않게 한 번에 두 번까지만 번쩍인다
  if (!root || still()) return; const d = el(`<i class="flash9" aria-hidden="true" style="background:${color}"></i>`); root.append(d); const n = Math.min(2, times);
  anim(d, n > 1 ? [{ opacity: top }, { opacity: 0.1, offset: 0.35 }, { opacity: top * 0.8, offset: 0.5 }, { opacity: 0 }] : [{ opacity: top }, { opacity: 0 }], 420 * n).then(() => d.remove());
}
export function hitstop(root, hold) { // 움직이던 것을 잠깐 멈춘다. hold는 정해진 시간 뒤에 부를 함수를 맡는다
  if (still()) return () => {}; const l = root.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && !a.pending && !(a instanceof CSSAnimation)) /* 막 시작해 아직 그려지지 않은 움직임을 멈추면 다시 켜도 첫 장면에 굳는다 */; l.forEach((a) => a.pause()); let on = true; const go = () => { if (on) { on = false; l.forEach((a) => a.playState === 'paused' && a.play()); } }; hold(go); return go;
}
const KIND = { // [색, 크기, 떨어지는 빠르기, 옆으로 흐름, 흔들림]. 빠르기는 초당 화면 높이의 몫
  petal: [['#f7c9d4', '#f3aebf', '#fff0f2'], 3, 0.09, 0.05, 1], leaf: [['#d98b3a', '#c9622f', '#e6b64c'], 3, 0.11, 0.06, 1.2], snow: [['#fff', '#dfe8f4'], 2, 0.08, -0.02, 0.7], rain: [['#b9cdea'], 1, 1.5, -0.12, 0], ember: [['#ffb03a', '#ff7a35', '#ffe08a'], 2, -0.16, 0.03, 0.9], dust: [['#fff3cf', '#ffe9b0'], 1, -0.015, 0.02, 0.6], glow: [['#ffe48a', '#d9f08a'], 2, -0.03, 0.01, 1.6], confetti: [['#ffd400', '#0b46d8', '#d3121f', '#fff', '#3f9a6a'], 4, 0.42, 0.02, 1.4], smoke: [['#cfd3dc', '#aeb4c2'], 4, -0.07, 0.06, 0.8],
};
export function air(host, kind, { n = 18, sec = 0 } = {}) { // 비, 눈, 꽃잎, 불티 같은 알갱이. 화면에서 빠지면 스스로 멈춘다
  const k = KIND[kind]; if (!k || still()) return () => {}; const [cols, size, vy, vx, sway] = k, c = document.createElement('canvas'), g = c.getContext('2d'); c.className = 'air9'; c.setAttribute('aria-hidden', 'true'); host.append(c);
  const P = Array.from({ length: n }, (_, i) => ({ x: (i * 0.618) % 1, y: kind === 'confetti' ? -(i * 0.37 % 1) : (i * 0.381) % 1, p: i * 1.7, s: 0.7 + (i * 7 % 6) / 10, c: cols[i % cols.length] })); let t = 0; const size0 = () => { c.width = Math.max(60, Math.round(host.clientWidth / 2)); c.height = Math.max(60, Math.round(host.clientHeight / 2)); }; size0();
  const off = loop((dt) => { t += dt; if (!c.isConnected || (sec && t > sec)) { off(); c.remove(); return; } if (Math.abs(c.width - host.clientWidth / 2) > 8) size0(); const W = c.width, H = c.height; g.clearRect(0, 0, W, H); g.globalAlpha = sec ? Math.min(1, (sec - t) * 2) : kind === 'dust' ? 0.6 : 0.9;
    for (const q of P) { q.y += vy * q.s * dt; q.x += (vx * q.s + Math.sin(t * 1.3 + q.p) * 0.02 * sway) * dt; if (q.y > 1.05 && !(sec && kind === 'confetti')) q.y = -0.05; if (q.y < -0.06 && vy < 0) q.y = 1.04; q.x = (q.x + 1) % 1; g.fillStyle = q.c; const X = Math.round(q.x * W), Y = Math.round(q.y * H); if (kind === 'rain') g.fillRect(X, Y, 1, 9); else g.fillRect(X, Y, size, Math.max(1, Math.round(size * (sway > 0.9 ? Math.abs(Math.sin(t * 3 + q.p)) : 1)))); } });
  return () => { off(); c.remove(); };
}
export const AIR = (era, place, night) => (place === 'hall' || place === 'room' ? 'dust' : night ? (era === 5 ? 'snow' : 'glow') : ['dust', 'petal', 'leaf', 'petal', 'dust', 'snow', 'petal'][era]); // 시대와 장소에 어울리는 알갱이
export const backdrop = (era, place, opt = {}) => layers(era, place, opt).map(([k, svg]) => pixel(`ly${era}${place}${opt.old ? 'o' : ''}${opt.night ? 'n' : ''}${k}`, svg, 720, 480, `px ly ${k}`)).join(''); // 하늘, 구름, 산, 앞 풍경이 서로 다른 빠르기로 움직인다
