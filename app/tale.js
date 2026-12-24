// 이야기 화면과 다시 보기. 메인 스토리는 대화, 캐릭터 스토리는 그 인물이 서 있는 짧은 글이다
import { $, $$, el, esc, icon, live, top } from './ui.js';
import { portrait, setEra, eraNow } from './art.js';
import { pixel, paint } from './scene.js';
import { back } from './backs.js';
import { bondLevel } from '../core/bond.js';
import { owned, findSub } from '../core/stage.js';
import { tellable } from '../core/story.js';
const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, INKS = ['#b5523c', '#3f6f8f', '#c99a3a', '#5b8a5e', '#7a5a86', '#8d6a4a'];
function room(full, night) { // 복구실. 책장에는 되찾은 시대만큼 색이 돌아오고, 가운데에 인쇄기 할멈이 있다
  let o = r(0, 0, 360, 240, '#d9cdb4') + r(0, 168, 360, 72, '#a98560') + r(0, 164, 360, 5, '#6b4a34') + [186, 206, 228].map((y) => r(0, y, 360, 2, '#8d6a4a')).join('');
  for (const [k, x] of [8, 66, 124, 182, 240, 298].entries()) { o += r(x, 24, 56, 142, '#6b4a34') + r(x + 3, 27, 50, 136, '#4a3226'); for (let n = 0; n < 4; n++) { const y = 27 + n * 34; o += r(x + 3, y + 31, 50, 3, '#8d6a4a'); for (let i = 0; i < 8; i++) { const h = 20 + (i * 7 + n * 5 + k * 3) % 9, c = k < full ? INKS[(i * 5 + n + k) % 6] : '#efe9da'; o += r(x + 4 + i * 6, y + 31 - h, 5, h, c) + (k < full ? r(x + 5 + i * 6, y + 36 - h, 3, 3, '#f4e6b8') : ''); } } }
  o += r(136, 62, 88, 106, '#2f3448') + r(132, 58, 96, 8, '#454c66') + r(144, 72, 72, 26, '#1f2333') + r(146, 74, 68, 9, '#8b93ad') + r(146, 86, 68, 9, '#6d7590') + r(140, 102, 80, 6, '#c99a3a') + r(156, 98, 48, 34, '#fffdf4') + (full ? [106, 111, 116, 121].map((y, i) => r(161, y, 38 - i * 7 % 13, 2, '#3b3b50')).join('') : '') + r(148, 132, 64, 8, '#454c66') + r(140, 160, 14, 10, '#1f2333') + r(206, 160, 14, 10, '#1f2333') + r(172, 44, 16, 14, '#454c66') + r(166, 40, 28, 5, '#c99a3a');
  o += `<circle cx="234" cy="92" r="15" fill="none" stroke="#c99a3a" stroke-width="4"/>` + r(232, 78, 4, 28, '#c99a3a') + r(220, 90, 28, 4, '#c99a3a') + (night ? r(0, 0, 360, 240, '#141a44" opacity=".42') + r(172, 4, 16, 6, '#ffe9a0') + '<path d="M172 10L96 168H264L188 10Z" fill="#ffe9a0" opacity=".16"/>' : r(178, 0, 4, 6, '#454c66') + r(168, 6, 24, 6, '#fff3c4'));
  return `<svg viewBox="0 0 360 240">${o}</svg>`;
}
export function tell(root, { cast, list, sfx, onEnd }) { // 장면을 차례로 보여 준다. 건너뛰면 남은 장면까지 끝난다
  $('.tale', root)?.remove(); const was = eraNow(), box = el(`<div class="tale" role="dialog" aria-modal="true" aria-label="이야기"><div class="set8"></div><header><p></p><button class="btn sm" data-k="skip">건너뛰기</button></header><div class="folk8"></div><div class="say8"><b></b><p></p><button class="btn pri" data-k="next">다음</button></div></div>`), folk = $('.folk8', box); let i = 0, k = 0, on = [], done = false;
  const end = () => { if (done) return; done = true; setEra(was); box.remove(); onEnd(); };
  const scene = () => { const x = list[i]; on = x.who ? [x.who] : []; folk.innerHTML = ''; $('header p', box).innerHTML = `<small>${esc(x.tag)}</small>${esc(x.t)}`; $('.set8', box).innerHTML = pixel(`tale${x.full ?? x.era}${x.place}${x.night ? 1 : 0}`, x.place === 'room' ? room(x.full, !!x.night) : back(x.era || 6, x.place, { night: !!x.night }), 360, 240, 'px'); paint(box); };
  const draw = () => { // 최근에 말한 세 사람까지 남기고, 지금 말하는 사람만 밝게 둔다
    const x = list[i], [w, t, m] = x.l[k], hid = w[0] === '?', who = w === '-' ? null : w.replace('?', ''); setEra(x.era === 6 ? 0 : x.era);
    if (who && !on.includes(who)) { if (on.length > 2) { const last = x.l.slice(0, k).map((l) => l[0].replace('?', '')), out = [...on].sort((a, b) => last.lastIndexOf(a) - last.lastIndexOf(b))[0]; on = on.map((v) => (v === out ? who : v)); } else on.push(who); }
    folk.innerHTML = on.map((v) => `<div class="${v === who || x.who ? 'on' : ''}${v === who && hid ? ' hid' : ''}">${portrait(v, { mood: v === who ? m : 3, name: v === who && !hid ? cast[v].name : '' })}</div>`).join(''); setEra(was);
    const name = hid ? '???' : who ? cast[who].name : ''; $('.say8 b', box).textContent = name; $('.say8', box).classList.toggle('nar', !who); const p = $('.say8 p', box); p.textContent = t; p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; live(name ? `${name}: ${t}` : t);
    $('[data-k=next]', box).textContent = i === list.length - 1 && k === x.l.length - 1 ? '닫기' : '다음';
  };
  const next = () => { if (done) return; sfx('tap'); if (++k >= list[i].l.length) { k = 0; if (++i >= list.length) return end(); scene(); } draw(); };
  box.addEventListener('click', (e) => { e.stopPropagation(); if (e.target.closest('[data-k=skip]')) return end(); next(); });
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); end(); } if (e.key === 'Tab') { e.preventDefault(); const b = $$('button', box); b[document.activeElement === b[1] ? 0 : 1].focus(); } });
  root.append(box); scene(); draw(); $('[data-k=next]', box).focus({ preventScroll: true });
}
export const main = (B, x) => ({ ...x, full: x.id === 'start' ? 0 : ['6-6', 'end'].includes(x.id) ? 6 : x.era - 1, night: x.id === 'start' || x.id === 'end' || (x.era === 5 && !['hall', 'room'].includes(x.place)), tag: x.id === 'start' ? '프롤로그' : x.id === 'end' ? '에필로그' : `${B.stages[x.era - 1].name}${x.id.includes(':') ? '' : ` ${x.id}`}` });
export function mine(D, id) { // 'ep:인물:번호'를 장면으로 바꾼다
  const [, who, n] = id.split(':'), p = D.cast[who], e = p?.ep[n]; if (!e) return null; const u = D.B.stages.flatMap((s) => s.subs).find((s) => s.mate === who); return { id, who, era: u ? Number(u.id[0]) : 0, place: 'room', full: 6, t: e[0], tag: `${p.name} ${Number(n) + 1}화`, l: e[1].map((t) => ['-', t]) };
}
export const epRows = (D, S, who) => D.cast[who].ep.map(([t], i) => (bondLevel(D.B, S.bond[who]) >= i + 2 ? `<button class="row" data-tale="ep:${who}:${i}">${icon('book')}<b>${esc(t)}</b><small>${i + 1}화</small></button>` : `<p class="lockrow">${icon('lock')}${i + 1}화: 호감도 ${i + 2}</p>`)).join('');
export function tales(D, S, v) { // 스토리 메뉴
  const B = D.B, own = v === 'char', got = owned(B, S.star), all = Object.keys(D.cast), tab = (k, t) => `<button data-tale="tab:${k}" aria-pressed="${own === (k === 'char')}">${t}</button>`; top('<h1>스토리</h1>');
  const need = (x) => (x.id.startsWith('open') ? `${B.stages[x.era - 1].name} 시대를 열면 볼 수 있습니다` : `${x.id === 'end' ? '6-6' : x.id} ${findSub(B, x.id === 'end' ? '6-6' : x.id).name} 통과`);
  const row = (x) => (tellable(B, S.star, x) ? `<button class="row" data-tale="${x.id}">${icon('play')}<b>${esc(x.t)}</b><small>${x.id.length === 3 && x.id !== 'end' ? x.id : ''}</small></button>` : `<p class="lockrow">${icon('lock')}${need(x)}</p>`), group = (t, l) => `<section class="wr"><h2>${t}</h2><nav class="menu">${l.map(row).join('')}</nav></section>`;
  const book = () => group('프롤로그', B.story.filter((x) => x.id === 'start')) + B.stages.map((st) => { const l = B.story.filter((x) => x.era === st.id), on = l.some((x) => tellable(B, S.star, x)); return on ? group(st.name, l) : `<section class="wr"><h2>${st.name}</h2><p class="lockrow">${icon('lock')}앞 시대를 통과하면 열립니다</p></section>`; }).join('') + group('에필로그', B.story.filter((x) => x.id === 'end'));
  return `<div class="tabs8" role="group" aria-label="스토리 갈래">${tab('main', '메인 스토리')}${tab('char', '캐릭터 스토리')}</div>${own ? got.map((k) => `<section class="wr"><h2 class="face8"><span>${portrait(k, { face: true })}</span>${D.cast[k].name}<small>호감도 ${bondLevel(B, S.bond[k])}</small></h2><nav class="menu">${epRows(D, S, k)}</nav></section>`).join('') + (got.length < all.length ? `<p class="cnt">아직 만나지 못한 동료 ${all.length - got.length}명</p>` : '') : book()}`;
}
