// 마을 걷기의 규칙. 땅의 종류, 막힌 칸, 길 찾기, 가까이 있는 것. 그림은 app/roamart.js가 이 값을 그대로 그린다
export const CELL = 8, LAND = { grass: 0, path: 1, sand: 2, water: 3, deep: 4, field: 5, paddy: 6, yard: 7, rock: 8 };
export const hash = (x, y = 0, s = 0) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, s = 0) { // 0~1로 부드럽게 이어지는 값
  const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), t = hash(a, b, s), r = hash(a + 1, b, s), l = hash(a, b + 1, s), k = hash(a + 1, b + 1, s);
  return (t + (r - t) * p) * (1 - q) + (l + (k - l) * p) * q;
}
export function toLine(l, x, y) { // 꺾은선까지의 거리. 점의 셋째 값은 그 자리의 반너비
  let best = 1e9; for (let i = 1; i < l.length; i++) { const [ax, ay, aw = 0] = l[i - 1], [bx, by, bw = 0] = l[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))), d = Math.hypot(x - ax - dx * t, y - ay - dy * t) - (aw + (bw - aw) * t); if (d < best) best = d; } return best;
}
export function land(M, x, y) {
  const n = (noise(x / 26, y / 26, 1) - 0.5) * 16 + (noise(x / 7, y / 7, 2) - 0.5) * 5, r = toLine(M.river, x, y) + n; if (r < -13) return LAND.deep; if (r < 0) return LAND.water; if (r < 13) return LAND.sand;
  for (const [x0, y0, w, h] of M.rock) if (x + n * 0.4 > x0 && x + n * 0.4 < x0 + w && y > y0 && y + n * 0.3 < y0 + h) return LAND.rock;
  for (const [k, x0, y0, w, h] of M.fields) if (x > x0 && x < x0 + w && y > y0 && y < y0 + h) return LAND[k];
  for (const l of M.paths) if (toLine(l, x, y) + n * 0.45 < 9) return LAND.path;
  for (const [cx, cy, rx, ry] of M.yards) if (Math.hypot((x - cx) / rx, (y - cy) / ry) + n * 0.014 < 1) return LAND.yard;
  return LAND.grass;
}
export const solid = (k) => k === LAND.water || k === LAND.deep || k === LAND.rock || k === LAND.paddy;
export function gridOf(M) { // 못 지나가는 칸은 1
  const w = Math.floor(M.w / CELL), h = Math.floor(M.h / CELL), g = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = (i + 0.5) * CELL, y = (j + 0.5) * CELL; if (i < 2 || j < 3 || i > w - 3 || j > h - 2 || solid(land(M, x, y))) g[j * w + i] = 1; }
  for (const [k, x, y] of M.things) { const s = M.kinds[k]; if (!s) continue; const [bw, bh] = s; for (let j = Math.floor((y - bh) / CELL); j <= Math.floor((y - 1) / CELL); j++) for (let i = Math.floor((x - bw / 2) / CELL); i <= Math.floor((x + bw / 2 - 1) / CELL); i++) if (i >= 0 && j >= 0 && i < w && j < h) g[j * w + i] = 1; }
  return { w, h, g };
}
export const shut = (G, x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i < 0 || j < 0 || i >= G.w || j >= G.h || G.g[j * G.w + i] === 1; };
export function push(G, x, y, dx, dy) { // 막히면 벽을 따라 미끄러진다
  if (!shut(G, x + dx, y + dy)) return [x + dx, y + dy]; if (dx && !shut(G, x + dx, y)) return [x + dx, y]; if (dy && !shut(G, x, y + dy)) return [x, y + dy]; return [x, y];
}
export const clear = (G, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 1; i <= n; i++) if (shut(G, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
export function route(G, from, to) { // 가장 짧은 길. 막힌 곳을 누르면 닿을 수 있는 가장 가까운 칸까지 간다
  const at = ([x, y]) => [Math.max(0, Math.min(G.w - 1, Math.floor(x / CELL))), Math.max(0, Math.min(G.h - 1, Math.floor(y / CELL)))], [sx, sy] = at(from), [tx, ty] = at(to), s = sy * G.w + sx, prev = new Int32Array(G.w * G.h).fill(-1), q = [s]; prev[s] = s; let best = s, far = Math.hypot(sx - tx, sy - ty);
  for (let n = 0; n < q.length && far > 0; n++) { const c = q[n], x = c % G.w, y = (c - x) / G.w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = x + dx, j = y + dy, k = j * G.w + i; if (i < 0 || j < 0 || i >= G.w || j >= G.h || prev[k] >= 0 || G.g[k] || (dx && dy && (G.g[y * G.w + i] || G.g[j * G.w + x]))) continue; prev[k] = c; q.push(k); const d = Math.hypot(i - tx, j - ty); if (d < far) { far = d; best = k; } } }
  const l = []; for (let c = best; c !== s; c = prev[c]) l.push([(c % G.w + 0.5) * CELL, (Math.floor(c / G.w) + 0.5) * CELL]); l.reverse(); if (far === 0 && l.length) l[l.length - 1] = shut(G, ...to) ? l.at(-1) : to;
  const out = []; let a = from; for (let i = 0; i < l.length;) { let k = i; while (k + 1 < l.length && k < i + 24 && clear(G, a, l[k + 1])) k++; out.push(l[k]); a = l[k]; i = k + 1; } return out; // 곧게 갈 수 있는 데는 한 번에 간다
}
export const near = (l, x, y, r = 34) => l.reduce((b, v) => { const d = Math.hypot(v.x - x, (v.y - y) * 1.2) - (v.r ?? 0); return d < r && (!b || d < b.d) ? { v, d } : b; }, null)?.v ?? null;
export const zoneAt = (M, x, y) => M.zones.find(([, , x0, y0, w, h]) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h) ?? null;
export const cleanRoam = (maps = {}, v) => Object.fromEntries(Object.keys(maps).filter((k) => Array.isArray(v?.[k])).map((k) => [k, maps[k].finds.map(([id]) => id).filter((id) => v[k].includes(id))]).filter(([, l]) => l.length));
