// 점을 찍어 그리는 도구. 면마다 밝기를 정하면 색 단계와 디더링으로 바꿔 준다. 화면 없이도 돌아간다
import { noise } from '../core/roam.js';
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const col = (h) => (0xff000000 | (parseInt(h.slice(5, 7), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(1, 3), 16)) >>> 0;
export const ramp = (s) => s.split(' ').map((h) => col('#' + h));
export const bay = (x, y) => (BAY[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
export const tone = (r, t, x, y, d = 0.7) => r[Math.max(0, Math.min(r.length - 1, Math.floor(t * r.length + (bay(x, y) - 0.5) * d)))];
export const px = (w, h) => ({ w, h, d: new Uint32Array(w * h) });
export const set = (p, x, y, c) => { x = Math.round(x); y = Math.round(y); if (c && x >= 0 && y >= 0 && x < p.w && y < p.h) p.d[y * p.w + x] = c; };
export const get = (p, x, y) => (x >= 0 && y >= 0 && x < p.w && y < p.h ? p.d[y * p.w + x] : 0);
const as = (f) => (typeof f === 'function' ? f : () => f);
export function rect(p, x, y, w, h, f) { const c = as(f); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(p, x + i, y + j, c(x + i, y + j, i / w, j / h)); }
export function ell(p, cx, cy, rx, ry, f) { const c = as(f); for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) set(p, x, y, c(x, y, u, v)); } }
export function pol(p, l, f) { // 다각형. 안쪽 점마다 색을 묻는다
  const c = as(f), xs = l.map((q) => q[0]), ys = l.map((q) => q[1]); for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) { let on = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [e, g] = l[j]; if ((b > y + 0.5) !== (g > y + 0.5) && x + 0.5 < (e - a) * (y + 0.5 - b) / (g - b) + a) on = !on; } if (on) set(p, x, y, c(x, y)); }
}
export function line(p, x0, y0, x1, y1, c, w = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), f = as(c); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let k = 0; k < w; k++) Math.abs(x1 - x0) > Math.abs(y1 - y0) ? set(p, x, y + k, f(x, y + k, k)) : set(p, x + k, y, f(x + k, y, k)); } }
export function rim(p, c, o = col('#2a1f33')) { // 바깥 윤곽선. c가 있으면 아래쪽만 짙게 한다
  const d = p.d.slice(), { w, h } = p; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (d[y * w + x]) continue; const up = y && d[(y - 1) * w + x], dn = y < h - 1 && d[(y + 1) * w + x], l = x && d[y * w + x - 1], r = x < w - 1 && d[y * w + x + 1]; if (up || dn || l || r) p.d[y * w + x] = dn && !up && c ? c : o; } return p;
}
export function paste(p, q, x0, y0, flip = false) { for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) { const c = q.d[y * q.w + (flip ? q.w - 1 - x : x)]; if (c) set(p, x0 + x, y0 + y, c); } }
export function leaf(p, cx, cy, rx, ry, r, s = 0, rough = 0.5) { // 잎 뭉치. 위 왼쪽이 밝다
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) { const u = (x - cx) / rx, v = (y - cy) / ry, e = noise(x / 2.6, y / 2.6, s); if (Math.hypot(u, v) > 0.78 + e * 0.34) continue; set(p, x, y, tone(r, 0.5 - u * 0.2 - v * 0.38 + (noise(x / 2.2, y / 1.8, s + 1) - 0.5) * rough, x, y, 0.4)); }
}
export function shadow(p, cx, cy, rx, ry) { // 땅 그림에 그림자를 겹친다
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { if (x < 0 || y < 0 || x >= p.w || y >= p.h) continue; const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d > 1 || (d > 0.72 && (x + y) & 1)) continue; const i = y * p.w + x, c = p.d[i]; p.d[i] = (0xff000000 | (((c >> 16 & 255) * 0.78 + 8) << 16) | ((c >> 8 & 255) * 0.66) << 8 | (c & 255) * 0.62) >>> 0; }
}
export function canvas(p) { const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.d.buffer), p.w, p.h), 0, 0); return c; }
