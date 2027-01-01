// 지도에서 여는 창. 사람과는 말을 고르며 이야기하고, 유물과 장소 앞에서는 안내판을 읽는다
import { $, $$, el, esc, live } from './ui.js';
import { canvas } from './roampx.js';
import { thing } from './roamart.js';
import { type } from './stageui.js';
const dpr = () => Math.min(3, devicePixelRatio || 1);
export function picture(src, w, h, [x, y, sw, sh] = [0, 0, src.width, src.height]) { // 점이 고르게 보이도록 기기 픽셀의 정수배로만 키운다. 큰 그림은 부드럽게 줄인다
  const c = document.createElement('canvas'), g = c.getContext('2d'), d = dpr(); c.width = Math.round(w * d); c.height = Math.round(h * d); const fit = Math.min(c.width / sw, c.height / sh), k = fit >= 1 ? Math.floor(fit) : fit; g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = 'high'; g.drawImage(src, x, y, sw, sh, Math.round((c.width - sw * k) / 2), Math.round(c.height - sh * k), Math.round(sw * k), Math.round(sh * k)); return c;
}
const HEAD = [8, 11, 32, 32]; // 그림 속 얼굴 자리
export const headOf = (pic, kid) => picture(pic, 90, 90, kid ? [8, 18, 32, 32] : HEAD);
function open(box, html, cls, label) { const b = el(`<section class="say5 ${cls}" role="dialog" aria-label="${label}">${html}</section>`); box.append(b); return b; }
// 말하는 창. turn()은 { line: { t, src }, mine, who }, { pick: [{ q }] }, null 중 하나를 준다
export function speak(box, { name, note, face, turn, choose, last = () => false, sfx, onEnd, tell = false }) {
  const b = open(box, '<div class="face5"></div><div class="text5"><b></b><em hidden></em><p></p><small class="src5" hidden></small></div><div class="pick5" hidden></div><button class="btn pri" data-k="more"></button>', tell ? 'tell5' : '', '대화'), more = $('[data-k=more]', b), box5 = $('.pick5', b), em = $('em', b), src = $('.src5', b); let stop = null, full = '', picks = null, over = false, who = null;
  const head = (v) => { const { name: n, note: m, face: f } = v; if (who === v) return; who = v; $('b', b).innerHTML = `${esc(n)}${m ? `<small>${esc(m)}</small>` : ''}`; const h = $('.face5', b); h.hidden = !f; h.replaceChildren(); h.classList.toggle('pal', f?.pal === true); b.classList.toggle('none5', !f); if (f) { if (f.html) h.innerHTML = f.html; else h.append(f); } };
  const end = () => { if (over) return; over = true; stop?.(); b.remove(); onEnd(); }, self = { name, note, face };
  const show = (v) => { if (!v) return end(); picks = v.pick ?? null; box5.hidden = !picks; more.hidden = !!picks; box5.innerHTML = ''; if (picks) { stop?.(); box5.innerHTML = `${v.ask ? `<p>${esc(v.ask)}</p>` : ''}${picks.map((o, i) => `<button data-pick="${i}"${o.end || o.back ? ' data-k="more" class="out5"' : o.lore ? ' class="lore5"' : ''}>${esc(o.q)}</button>`).join('')}`; $('button', box5).focus({ preventScroll: true }); b.scrollTop = 1e4; return; }
    head(v.who ?? self); em.hidden = !v.mine; em.textContent = v.mine ? `나: ${v.mine}` : ''; src.hidden = !v.line.src; src.textContent = v.line.src ? `기록에 전하는 말 · ${v.line.src}` : ''; stop?.(); full = v.line.t; stop = type(b, '.text5>p', full); live(`${who.name ? `${who.name}: ` : ''}${v.line.t}`); more.textContent = last() ? '닫기' : '다음'; more.focus({ preventScroll: true }); };
  const api = { get low() { return b.offsetHeight / 2; }, next() { if (picks || over) return; if ($('.text5>p', b).textContent !== full) return stop(); sfx('tap'); show(turn()); }, close: end, pick(i) { const o = picks?.[i]; if (!o) return; sfx('tap'); picks = null; show(choose(o, i)); } };
  b.addEventListener('click', (e) => { const t = e.target.closest('button'); if (!t) return; e.stopPropagation(); if (t.dataset.pick) api.pick(Number(t.dataset.pick)); else api.next(); }); show(turn()); return api;
}
export function lines(l, n = 0) { return { turn: () => (n < l.length ? { line: { t: l[n++] } } : null), last: () => n >= l.length }; }
export function board(box, { v, item, sfx, onEnd }) { // 안내판. 시험에 나온 설명을 모아 보여 준다
  const b = open(box, `<div class="face5 wide5"></div><div class="text5"><b>${esc(item.n)}<small>${esc(item.t)}</small></b><p class="at5">${esc(v.what)}</p></div><div class="read5"><h3>시험에 나온 설명</h3><ul>${item.c.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div><button class="btn pri" data-k="more">닫기</button>`, 'sign5', '안내판'); let over = false; $('.face5', b).append(picture(canvas(thing(v.kind, v.tx, v.ty)[0]), 130, 104)); live(`${item.n}. ${item.c.join(' ')}`); void sfx;
  const end = () => { if (over) return; over = true; b.remove(); onEnd(); }; $$('button', b).forEach((e) => e.addEventListener('click', (q) => { q.stopPropagation(); end(); })); $('[data-k=more]', b).focus({ preventScroll: true }); return { get low() { return b.offsetHeight / 2; }, next: end, close: end };
}
