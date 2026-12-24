// 글자와 판으로 된 놀이의 재료: 암호 단서, 물길, 십자말, 글자 찾기 판
export const norm = (t) => String(t).replace(/[^가-힣0-9]/g, '');
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
export const chosung = (t) => [...t].map((c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
// 암호 한 글자의 단서. 2: 맞음, 1: 첫소리나 가운뎃소리가 같음, 0: 다른 자리에 있음, -1: 없음
const jamo = (c) => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? [Math.floor(n / 588), Math.floor(n % 588 / 28)] : [c, c]; };
export const clue = (key, guess) => [...norm(guess)].map((c, i) => { const k = key[i]; if (c === k) return 2; if (k) { const a = jamo(c), b = jamo(k); if (a[0] === b[0] || a[1] === b[1]) return 1; } return key.includes(c) ? 0 : -1; });

const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // 위, 오른쪽, 아래, 왼쪽
export const SHAPE = { line: [0, 2], bend: [0, 1], tee: [0, 1, 3] };
export function pipes(n, r) { // 위쪽 샘에서 어느 답으로도 갈 수 있는 물길판. 관 조각은 돌릴 수 있다
  const W = n + 1, H = 4, start = r.int(W), need = Array.from({ length: W * H }, () => new Set()), at = (x, y) => y * W + x;
  for (let k = 0; k < n; k++) { // 끝 k의 자리까지 내려가는 길을 하나씩 만들고 지나는 칸의 모양을 모은다
    const goal = k + (k >= n / 2 ? 1 : 0); let x = start, y = 0, from = 0; const turn = r.int(H);
    while (y < H) { let to = 2; if (y === turn && x !== goal) to = x < goal ? 1 : 3; need[at(x, y)].add((from + 2) % 4 === to ? 'line' : 'bend'); x += DIR[to][0]; y += DIR[to][1]; from = (to + 2) % 4; }
  }
  const x = { W, H, start, ends: Array.from({ length: n }, (_, k) => k + (k >= n / 2 ? 1 : 0)), cells: need.map((s) => ({ k: s.size > 1 ? 'tee' : [...s][0] ?? r.pick(['line', 'bend', 'bend']), r: 0 })) };
  do for (const c of x.cells) c.r = r.int(4); while (flow(x, x.cells.map((c) => c.r)).out.length); // 처음부터 이어져 있으면 다시 섞는다
  return x;
}
export function flow(x, rot) { // 물이 닿는 칸과 끝를 찾는다
  const open = (i) => SHAPE[x.cells[i].k].map((d) => (d + rot[i]) % 4), wet = new Set(), out = new Set(), q = [[x.start, 0, 0]];
  while (q.length) {
    const [cx, cy, from] = q.pop(), i = cy * x.W + cx; if (cx < 0 || cx >= x.W || cy < 0) continue;
    if (cy >= x.H) { const e = x.ends.indexOf(cx); if (e >= 0) out.add(e); continue; }
    const o = open(i); if (!o.includes(from) || wet.has(i)) continue; wet.add(i); for (const d of o) if (d !== from) q.push([cx + DIR[d][0], cy + DIR[d][1], (d + 2) % 4]);
  }
  return { wet, out: [...out].sort() };
}
export function cross(bank, q, r, clash) { // 글자가 겹치는 이름을 엮는다. 첫 낱말이 이번 항목이다
  const words = [], grid = new Map(), id = (x, y) => x + ',' + y, put = (o, x, y, dir) => { const key = norm(o.n); [...key].forEach((ch, i) => grid.set(id(x + (dir ? 0 : i), y + (dir ? i : 0)), ch)); words.push({ key, x, y, dir, cue: r.pick(o.c), who: o.id }); };
  put(q, 0, 0, 0); const era = (o) => o.z[0] === q.z[0], pool = r.shuffle(bank.items.filter((o) => /^[가-힣 ]{2,7}$/.test(o.n) && !clash(o, q))).sort((a, b) => era(b) - era(a));
  for (const o of pool) {
    if (words.length >= 4) break; const key = norm(o.n); if (words.some((w) => w.key.includes(key) || key.includes(w.key) || clash(o, bank.byId.get(w.who)))) continue;
    spot: for (const w of [...words]) for (let i = 0; i < w.key.length; i++) for (let j = 0; j < key.length; j++) {
      if (w.key[i] !== key[j]) continue; const dir = 1 - w.dir, x = w.x + (w.dir ? 0 : i) - (dir ? 0 : j), y = w.y + (w.dir ? i : 0) - (dir ? j : 0), dx = dir ? 0 : 1, dy = dir ? 1 : 0;
      if (grid.has(id(x - dx, y - dy)) || grid.has(id(x + dx * key.length, y + dy * key.length))) continue;
      const xs = [...words.flatMap((v) => [v.x, v.x + (v.dir ? 0 : v.key.length - 1)]), x, x + dx * (key.length - 1)], ys = [...words.flatMap((v) => [v.y, v.y + (v.dir ? v.key.length - 1 : 0)]), y, y + dy * (key.length - 1)]; if (Math.max(...xs) - Math.min(...xs) > 6 || Math.max(...ys) - Math.min(...ys) > 6) continue;
      if (![...key].every((ch, k) => { const a = x + dx * k, b = y + dy * k, was = grid.get(id(a, b)); return was ? was === ch : !grid.has(id(a + dy, b + dx)) && !grid.has(id(a - dy, b - dx)); })) continue;
      put(o, x, y, dir); break spot;
    }
  }
  const mx = Math.min(...words.map((w) => w.x)), my = Math.min(...words.map((w) => w.y)); for (const w of words) { w.x -= mx; w.y -= my; }
  return words.length < 3 ? null : { words, W: Math.max(...words.map((w) => w.x + (w.dir ? 1 : w.key.length))), H: Math.max(...words.map((w) => w.y + (w.dir ? w.key.length : 1))) };
}
const STEP = [[1, 0], [0, 1], [1, 1]];
export function letterGrid(key, others, r, W) { // 이름을 숨긴 글자판. 다른 이름도 함께 숨겨 아는 사람만 고를 수 있게 한다
  const g = Array(W * W).fill(''), lay = (w) => { for (let k = 0; k < 40; k++) { const [dx, dy] = r.pick(STEP), n = w.length - 1; if (n >= W) return false; const x = r.int(W - dx * n), y = r.int(W - dy * n), at = [...w].map((_, i) => (y + dy * i) * W + x + dx * i); if (at.every((c, i) => !g[c] || g[c] === w[i])) { at.forEach((c, i) => { g[c] = w[i]; }); return true; } } return false; };
  if (!lay(key)) return null; for (const w of others) lay(w); const more = [...new Set(others.join(''))].filter((c) => !key.includes(c)); if (!more.length) return null; return g.map((c) => c || r.pick(more));
}
export function lineOf(W, a, b) { // 두 칸 사이의 곧은 줄
  const x = a % W, y = Math.floor(a / W), dx = b % W - x, dy = Math.floor(b / W) - y, n = Math.max(Math.abs(dx), Math.abs(dy)); if (!Number.isInteger(a) || !Number.isInteger(b) || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return []; return Array.from({ length: n + 1 }, (_, i) => (y + Math.sign(dy) * i) * W + x + Math.sign(dx) * i);
}
