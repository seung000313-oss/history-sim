// 지도에서 하는 일. 무너진 집을 세우고 덮개돌을 올린다. 손놀림의 규칙과 일터의 자리만 정하고 그림은 app/roamwork.js가 그린다
// 손놀림: beat 박자 맞춰 누르기, hold 눌렀다 떼기, mash 여러 번 누르기, pick 순서 고르기, carry 둘레에서 주워 오기
import { hash } from './roam.js';
export const HOW = ['beat', 'hold', 'mash', 'pick', 'carry'], FX = ['build', 'stack', 'raise', 'dig', 'paint', 'mend', 'fire', 'light', 'plant', 'ring', 'pull', 'rail', 'dolmen', 'print', 'clean', 'hoist', 'fill', 'grow'], GOODS = ['stone', 'wood', 'clay', 'brick', 'rice', 'book', 'fish', 'crate', 'coin', 'bowl', 'flower', 'paper', 'coal', 'gold'];
export const BAND = [0.62, 0.94], WIN = 0.17; // 뗄 때의 힘, 가운데에서 벗어나도 되는 만큼
export const job = ([id, art, fx, how, name, verb, fact]) => ({ id, art, fx, name, verb, fact, how: how.split(' + ').map((s) => { const [k, a, b] = s.split(':'); return k === 'pick' ? { k, parts: a.split('/'), n: a.split('/').length } : { k, n: Number(a), good: b }; }) });
export const begin = (j) => ({ how: j.how, at: 0, n: 0, t: 0, v: 0, on: false, hand: 0, done: false });
export const now = (s) => s.how[s.at] ?? null;
export const progress = (s) => (s.done ? 1 : (s.at + Math.min(1, s.n / now(s).n)) / s.how.length);
export const mark = (s) => { const u = (s.t * (0.62 + s.n * 0.035)) % 2; return u < 1 ? u : 2 - u; }; // 오가는 표시. 할수록 조금 빨라진다
function gain(s, n = 1) { s.n += n; if (s.n >= now(s).n - 1e-6) { s.at++; s.n = 0; s.v = 0; s.t = 0; s.on = false; if (s.at >= s.how.length) { s.done = true; return 'done'; } return 'next'; } return 'ok'; }
export function press(s, i = 0, easy = false) { // 누른 순간. ok, miss, next, done 중 하나나 null
  const h = now(s); if (!h) return null; if (h.k === 'beat') { const hit = Math.abs(mark(s) - 0.5) < (easy ? 0.5 : WIN); if (!hit) return 'miss'; s.t = (s.n + 1) % 2 ? 1 : 0; return gain(s); } if (h.k === 'mash') return gain(s); if (h.k === 'pick') return i === s.n ? gain(s) : 'miss'; if (h.k === 'hold') { s.on = true; s.v = 0; } return null;
}
export function release(s, easy = false) { const h = now(s); if (h?.k !== 'hold' || !s.on) return null; const ok = s.v >= (easy ? 0.2 : BAND[0]) && s.v <= (easy ? 2 : BAND[1]); s.on = false; s.v = 0; return ok ? gain(s) : 'miss'; }
export function step(s, dt) { const h = now(s); if (!h) return null; s.t += dt; if (h.k === 'hold' && s.on) { s.v += dt * 0.72; if (s.v > 1.06) { s.on = false; s.v = 0; return 'miss'; } } if (h.k === 'mash') s.n = Math.max(Math.floor(s.n / 4) * 4, s.n - dt * 1.1); return null; } // 쉬면 조금 밀리지만 네 번마다 자리를 지킨다
export const take = (s) => { if (now(s)?.k !== 'carry' || s.hand + s.n >= now(s).n) return false; s.hand++; return true; };
export const put = (s) => { const n = s.hand; if (now(s)?.k !== 'carry' || !n) return null; s.hand = 0; return gain(s, n); };
export const order = (h, seed) => h.parts.map((t, i) => ({ t, i })).sort((a, b) => hash(a.i, seed, 5) - hash(b.i, seed, 5)); // 보기를 섞는 차례
export const cleanWork = (zones, v) => Object.fromEntries(Object.entries(zones).filter(([k, z]) => z.work && Array.isArray(v?.[k])).map(([k, z]) => [k, z.work.map(([id]) => id).filter((id) => v[k].includes(id))]).filter(([, l]) => l.length));
