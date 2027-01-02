// 마을 걷기의 규칙. 땅의 종류, 막힌 칸, 길 찾기, 가까이 있는 것. 그림은 app/roamart.js가 이 값을 그대로 그린다
export const CELL = 8, LAND = { grass: 0, path: 1, sand: 2, water: 3, deep: 4, field: 5, paddy: 6, yard: 7, rock: 8, bridge: 9, pave: 10 };
export const hash = (x, y = 0, s = 0) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y, s = 0) { // 0~1로 부드럽게 이어지는 값
  const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), t = hash(a, b, s), r = hash(a + 1, b, s), l = hash(a, b + 1, s), k = hash(a + 1, b + 1, s);
  return (t + (r - t) * p) * (1 - q) + (l + (k - l) * p) * q;
}
export const solid = (k) => k === LAND.water || k === LAND.deep || k === LAND.rock || k === LAND.paddy;
export const shut = (G, x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i < 0 || j < 0 || i >= G.w || j >= G.h || G.g[j * G.w + i] === 1; };
export const clear = (G, a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 1; i <= n; i++) if (shut(G, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
export function route(G, from, to) { // 가장 짧은 길. 막힌 곳을 누르면 닿을 수 있는 가장 가까운 칸까지 간다
  const at = ([x, y]) => [Math.max(0, Math.min(G.w - 1, Math.floor(x / CELL))), Math.max(0, Math.min(G.h - 1, Math.floor(y / CELL)))], [sx, sy] = at(from), [tx, ty] = at(to), s = sy * G.w + sx, prev = new Int32Array(G.w * G.h).fill(-1), q = [s]; prev[s] = s; let best = s, far = Math.hypot(sx - tx, sy - ty);
  for (let n = 0; n < q.length && far > 0; n++) { const c = q[n], x = c % G.w, y = (c - x) / G.w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const i = x + dx, j = y + dy, k = j * G.w + i; if (i < 0 || j < 0 || i >= G.w || j >= G.h || prev[k] >= 0 || G.g[k] || (dx && dy && (G.g[y * G.w + i] || G.g[j * G.w + x]))) continue; prev[k] = c; q.push(k); const d = Math.hypot(i - tx, j - ty); if (d < far) { far = d; best = k; } } }
  const l = []; for (let c = best; c !== s; c = prev[c]) l.push([(c % G.w + 0.5) * CELL, (Math.floor(c / G.w) + 0.5) * CELL]); l.reverse(); if (far === 0 && l.length) l[l.length - 1] = shut(G, ...to) ? l.at(-1) : to;
  const out = []; let a = from; for (let i = 0; i < l.length;) { let k = i; while (k + 1 < l.length && k < i + 24 && clear(G, a, l[k + 1])) k++; out.push(l[k]); a = l[k]; i = k + 1; } return out; // 곧게 갈 수 있는 데는 한 번에 간다
}
export const near = (l, x, y, r = 34) => l.reduce((b, v) => { const d = Math.hypot(v.x - x, (v.y - y) * 1.2) - (v.r ?? 0); return d < r && (!b || d < b.d) ? { v, d } : b; }, null)?.v ?? null;
export const cleanRoam = (maps = {}, v) => Object.fromEntries(Object.keys(maps).filter((k) => Array.isArray(v?.[k])).map((k) => [k, maps[k].finds.map(([id]) => id).filter((id) => v[k].includes(id))]).filter(([, l]) => l.length));
// 구역을 함께 걷는 일행. 드물게 나오던 사람부터 차례로 돌려 최대 네 명, 기본 세 사람은 번갈아 채운다. more는 합류한 뒤에만 나오는 사람의 말이다
export function company(cast, more, joined, me, turn, base = ['red', 'blue', 'yellow']) {
  const spin = (l) => l.map((_, i) => l[(i + turn) % l.length]), all = { ...cast, ...Object.fromEntries(Object.entries(more ?? {}).filter(([k]) => joined.includes(k))) }, k = Object.keys(all).filter((v) => v !== me), rare = spin(k.filter((v) => !base.includes(v))).slice(0, 4), old = spin(k.filter((v) => base.includes(v))); return [...rare, ...old.slice(0, Math.max(1, 4 - rare.length))].map((v) => [v, all[v]]);
}
export function sails(docks, d, lock) { // 이 나루에서 갈 수 있는 곳. 강은 같은 강끼리, 항구는 항구끼리 이어진다
  const l = docks.filter((o) => o !== d && ((o.water === d.water && d.water !== '바다') || (o.port && d.port))); return { near: !!d.b, away: l.filter((o) => !lock(o.z)), shut: l.filter((o) => lock(o.z)).length };
}
