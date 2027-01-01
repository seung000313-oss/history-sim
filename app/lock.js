// 공개 주소용 빌드의 문제 자료를 푼다. 비밀번호 대신 만든 열쇠만 이 기기에 남긴다
import { $ } from './ui.js';
const KEY = 'history-sim:key', b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))), raw = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
let held = null; // 이번에 쓴 열쇠
export const unseal = async (buf) => { const box = new Uint8Array(buf), k = await crypto.subtle.importKey('raw', held, 'AES-GCM', false, ['decrypt']); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.slice(0, 12) }, k, box.slice(12)); };
const open = async (bits, box) => { const k = await crypto.subtle.importKey('raw', bits, 'AES-GCM', false, ['decrypt']), z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: box.slice(0, 12) }, k, box.slice(12)); return new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).json(); };
export async function unlock(app, setting, names) { // 이름마다 data/이름.enc를 풀어 돌려준다
  const boxes = await Promise.all(names.map(async (n) => { const r = await fetch(`data/${n}.enc`); if (!r.ok) throw Error(n); return new Uint8Array(await r.arrayBuffer()); })), all = (bits) => Promise.all(boxes.map((b) => open(bits, b))), [salt, rounds] = setting.split(' ');
  try { const bits = raw(localStorage.getItem(KEY)), got = await all(bits); held = bits; return got; } catch { /* 열쇠가 없거나 바뀌었으면 묻는다 */ }
  document.body.dataset.phase = 'lock'; app.innerHTML = '<main class="page"><form class="lock"><h1 class="logo">한국사 복구반</h1><label for="pw">비밀번호</label><input id="pw" type="password" autocomplete="current-password" autocapitalize="off" spellcheck="false" required><button class="btn pri">열기</button><p id="pwmsg" role="alert"></p></form></main>';
  return new Promise((done) => $('.lock', app).addEventListener('submit', async (e) => {
    e.preventDefault(); const b = $('.lock button', app), m = $('#pwmsg'); if (b.disabled) return; b.disabled = true; m.textContent = '여는 중';
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode($('#pw').value.trim().toLowerCase()), 'PBKDF2', false, ['deriveBits']), bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: raw(salt), iterations: Number(rounds) }, base, 256);
    try { const got = await all(bits); held = bits; try { localStorage.setItem(KEY, b64(bits)); } catch { /* 저장이 막히면 다음에 다시 묻는다 */ } done(got); } catch { m.textContent = '비밀번호가 다릅니다.'; b.disabled = false; $('#pw').select(); }
  }));
}
