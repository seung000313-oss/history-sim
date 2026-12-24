// 잇고 맞추고 써넣는 놀이
import { $, $$, esc, icon, anim } from './ui.js';
import { flow, SHAPE, clue, norm, chosung } from '../core/puzzles.js';
import { chibi } from './art.js';
import { VIEW } from './games1.js';
export { VIEW };
const shake = (e) => anim(e, [{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 220, { fill: 'none' });
const field = (name, max = 24, extra = '') => `<input autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${max}" aria-label="${name}"${extra}>`, focus = (e) => { if (matchMedia('(hover: hover)').matches) e.focus({ preventScroll: true }); };
export { shake };

VIEW.wire = (host, x, c) => { // 왼쪽 이름에서 오른쪽 설명으로 줄을 끈다
  const n = x.left.length, to = Array(n).fill(null), C = ['#c9503f', '#2f7f9a', '#6d8f3c', '#8a63b8']; let from = null, drag = null, busy = false, picked = null;
  host.innerHTML = `<div class="g-wire"><svg class="wires" aria-hidden="true"></svg><div class="colm">${x.left.map((t, i) => `<button class="term l" data-l="${i}" style="--c:${C[i]}"><span>${esc(t)}</span><i></i></button>`).join('')}</div><div class="colm">${x.right.map((o, i) => `<button class="term r" data-r="${i}"><i></i><span>${esc(o.t)}</span></button>`).join('')}</div><button class="btn pri power" disabled>${icon('ok')}매듭짓기</button></div>`;
  const G = host.firstElementChild, sv = $('.wires', host), btn = $('.power', host), pin = (e) => { const r = $('i', e).getBoundingClientRect(), g = G.getBoundingClientRect(); return [r.left + r.width / 2 - g.left, r.top + r.height / 2 - g.top]; };
  const curve = ([a, b], [p, q]) => { const m = Math.max(30, (p - a) * 0.55); return `M${a} ${b}C${a + m} ${b + 18} ${p - m} ${q + 18} ${p} ${q}`; };
  const draw = () => { sv.setAttribute('viewBox', `0 0 ${G.clientWidth} ${G.clientHeight}`); const L = $$('.l', host), R = $$('.r', host); let o = ''; to.forEach((r, i) => { if (r !== null) { const d = curve(pin(L[i]), pin(R[r])); o += `<path d="${d}" stroke="#22303a" stroke-width="9"/><path d="${d}" stroke="${C[i]}" stroke-width="5.500" class="${busy ? (x.right[r].i === i ? 'flow' : 'cut') : ''}"/>`; } }); if (drag) o += `<path d="${curve(pin(L[from]), drag)}" stroke="${C[from]}" stroke-width="5.500" opacity=".7"/>`; sv.innerHTML = o; L.forEach((e, i) => e.classList.toggle('sel', picked === i)); btn.disabled = to.some((r) => r === null) || busy; };
  const join = (l, r) => { if (busy) return; to.forEach((v, i) => { if (v === r) to[i] = null; }); to[l] = r; picked = null; c.sfx('tap'); draw(); };
  const under = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.r');
  G.addEventListener('pointerdown', (e) => { const l = e.target.closest('.l'); if (l && !busy) { from = Number(l.dataset.l); drag = null; } });
  const mv = (e) => { if (from === null || busy) return; const g = G.getBoundingClientRect(); drag = [e.clientX - g.left, e.clientY - g.top]; draw(); }; G.addEventListener('pointermove', mv);
  G.addEventListener('pointerup', (e) => { if (from !== null && drag) { const r = under(e); if (r) join(from, Number(r.dataset.r)); } from = null; drag = null; draw(); }); G.addEventListener('pointercancel', () => { from = drag = null; draw(); });
  G.addEventListener('click', (e) => { const l = e.target.closest('.l'), r = e.target.closest('.r'); if (busy) return; if (l) { picked = Number(l.dataset.l); to[picked] = null; draw(); } else if (r && picked !== null) join(picked, Number(r.dataset.r)); });
  const end = async () => { if (busy) return; busy = true; timer.stop(); draw(); const good = to.every((r, i) => x.right[r]?.i === i); $$('.r', host).forEach((e, r) => e.classList.add(to[x.right[r].i] === r ? 'ok' : 'no')); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(1); c.done(to.map((v) => v ?? -1)); };
  const timer = c.bar(x.sec + c.read, end); btn.addEventListener('click', end); c.resize(draw); draw();
};

VIEW.letters = (host, x, c) => { // 활자를 판에 순서대로 끼운다
  const slot = [], cho = chosung(x.key)[0]; let busy = false;
  host.innerHTML = `<div class="g-letters">${x.cue ? `<p class="cue">${esc(x.cue)}</p>` : ''}<div class="plate">${[...x.key].map((_, i) => `<button class="slot" data-s="${i}" aria-label="${i + 1}번째 칸">${i ? '' : `<small>${cho}</small>`}</button>`).join('')}</div><div class="tiles">${x.tiles.map((t, i) => `<button class="tile" data-t="${i}">${esc(t)}</button>`).join('')}</div><button class="btn pri fixit" disabled>확정</button></div>`;
  const S = $$('.slot', host), T = $$('.tile', host), draw = () => { S.forEach((s, i) => { s.innerHTML = slot[i] === undefined ? (i ? '' : `<small>${cho}</small>`) : esc(x.tiles[slot[i]]); s.classList.toggle('full', slot[i] !== undefined); }); T.forEach((t, i) => { t.disabled = slot.includes(i); }); $('.fixit', host).disabled = busy || ![...x.key].every((_, k) => slot[k] !== undefined); };
  const end = async () => { if (busy) return; busy = true; timer.stop(); const w = [...x.key].map((_, i) => x.tiles[slot[i]] ?? '').join(''), good = w === x.key; S.forEach((s, i) => s.classList.add(x.tiles[slot[i]] === x.key[i] ? 'ok' : 'no')); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(0.9); c.done(w); };
  host.addEventListener('click', (e) => { if (busy) return; const t = e.target.closest('.tile'), s = e.target.closest('.slot'); if (t) { let i = 0; while (slot[i] !== undefined) i++; if (i >= x.key.length) return; slot[i] = Number(t.dataset.t); c.sfx('thud'); draw(); anim(S[i], [{ transform: 'scale(1.250)' }, { transform: 'none' }], 160); if ([...x.key].every((_, k) => slot[k] !== undefined)) { if ([...x.key].every((ch, k) => x.tiles[slot[k]] === ch)) end(); else { c.sfx('miss'); anim($('.plate', host), [{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 220); $('.plate', host).classList.add('bad'); } } } else if (s && slot[s.dataset.s] !== undefined) { slot[s.dataset.s] = undefined; $('.plate', host).classList.remove('bad'); c.sfx('tick'); draw(); } });
  const timer = c.bar(x.sec + c.read, end); $('.fixit', host).addEventListener('click', end); draw();
};

const sound = (t) => [...t].map((c) => (c === ' ' ? '<i class="gap"></i>' : `<b>${esc(c)}</b>`)).join('');
VIEW.radio = (host, x, c) => { // 파발이 전한 첫소리를 보고 말을 완성한다
  let busy = false; host.innerHTML = `<form class="g-radio">${x.cue ? `<p class="cue">${esc(x.cue)}</p>` : ''}<div class="rider">${chibi(c.mate)}</div><p class="cho">${sound(x.cho)}</p><div class="say"><input id="say" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" aria-label="답"><button class="btn pri">답하기</button></div></form>`;
  const f = $('form', host), inp = $('input', host);
  const end = async () => { if (busy) return; busy = true; timer.stop(); inp.readOnly = true; const good = inp.value.replace(/[^가-힣]/g, '') === x.key; f.classList.add(good ? 'ok' : 'no'); if (!good) $('.cho', host).innerHTML = sound(x.key); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(1); c.done(inp.value); };
  f.addEventListener('submit', (e) => { e.preventDefault(); if (inp.value.trim()) end(); }); const timer = c.bar(x.sec + c.read, end); if (matchMedia('(hover: hover)').matches) inp.focus({ preventScroll: true });
};

VIEW.flash = (host, x, c) => { // 어두운 서고를 비춰 남의 쪽지 하나를 찾는다
  let sel = -1, busy = false; host.innerHTML = `<div class="g-flash"><div class="board">${x.items.map((o, i) => `<button class="memo" data-i="${i}" style="--r:${[-2, 1.5, -1, 2, -1.5][i % 5]}deg">${esc(o.t)}</button>`).join('')}<div class="dark"></div></div><button class="btn pri tell" disabled>이 쪽지입니다</button></div>`;
  const b = $('.board', host), d = $('.dark', host), M = $$('.memo', host), btn = $('.tell', host), light = (px, py) => { d.style.setProperty('--x', px + 'px'); d.style.setProperty('--y', py + 'px'); }, at = (e) => { const r = b.getBoundingClientRect(); light(e.clientX - r.left, e.clientY - r.top); };
  light(60, 40); b.addEventListener('pointermove', at); b.addEventListener('pointerdown', at); b.addEventListener('focusin', (e) => { const m = e.target.closest('.memo'); if (m) light(m.offsetLeft + m.offsetWidth / 2, m.offsetTop + m.offsetHeight / 2); });
  b.addEventListener('click', (e) => { const m = e.target.closest('.memo'); if (!m || busy) return; sel = Number(m.dataset.i); M.forEach((k, i) => k.setAttribute('aria-pressed', i === sel)); btn.disabled = false; c.sfx('tap'); });
  const end = async () => { if (busy) return; busy = true; timer.stop(); d.classList.add('off'); const good = x.items[sel] && !x.items[sel].ok; M.forEach((m, i) => { if (!x.items[i].ok) m.classList.add('no'); }); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(1); c.done(sel); };
  const timer = c.bar(x.sec + c.read, end); btn.addEventListener('click', end);
};

VIEW.recall = (host, x, c) => { // 네 장을 외운 뒤 사라진 한 장을 찾는다
  let busy = true, timer; host.innerHTML = `<div class="g-recall"><div class="quad">${x.show.map((t) => `<div class="pic"><span>${esc(t.t)}</span></div>`).join('')}</div><div class="opts"></div><button class="btn known">외웠습니다</button></div>`;
  const pics = $$('.pic', host), opts = $('.opts', host);
  const hide = async () => { const known = $('.known', host); if (!known) return; timer.stop(); known.remove(); await anim($('.quad', host), [{ transform: 'none' }, { transform: 'rotateX(90deg)' }], 220, { fill: 'none' }); if (c.dead) return; pics[x.hole].classList.add('hole'); pics[x.hole].innerHTML = '<span>?</span>'; c.sfx('shutter'); await anim($('.quad', host), [{ transform: 'rotateX(90deg)' }, { transform: 'none' }], 220, { fill: 'none' }); if (c.dead) return; opts.innerHTML = x.opts.map((o, i) => `<button class="opt" data-k="${i}">${esc(o.t)}</button>`).join(''); busy = false; timer = c.bar(x.sec, () => pick(-1)); };
  const pick = async (k) => { if (busy) return; busy = true; timer.stop(); const good = x.opts[k]?.ok, O = $$('.opt', host); O[x.opts.findIndex((o) => o.ok)].classList.add('ok'); if (!good && k >= 0) O[k].classList.add('no'); pics[x.hole].innerHTML = `<span>${esc(x.show[x.hole].t)}</span>`; pics[x.hole].classList.remove('hole'); pics[x.hole].classList.add('ok'); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(0.9); c.done(k); };
  opts.addEventListener('click', (e) => { const b = e.target.closest('.opt'); if (b) pick(Number(b.dataset.k)); }); $('.known', host).addEventListener('click', () => hide()); timer = c.bar(x.look + c.read, hide);
};

VIEW.gauge = (host, x, c) => { // 바늘을 끌어 기준값에 맞춘다
  const n = x.opts.length, ang = (i) => -78 + 156 * i / (n - 1), long = x.opts.some((o) => o.t.length > 6); let k = -1, a = -100, v = 0, goal = -100, busy = false;
  host.innerHTML = `<div class="g-gauge">${x.cue ? `<p class="cue">${esc(x.cue)}</p>` : ''}<div class="dial"><svg viewBox="-110 -112 220 136" aria-hidden="true"><path d="M-92 14A93 93 0 1 1 92 14" fill="#fbfcfb" stroke="#2b3a42" stroke-width="5"/><path d="M-76 6A76 76 0 0 1 76 6" fill="none" stroke="#d5dedb" stroke-width="9"/>${x.opts.map((_, i) => `<path d="M0 -84V-68" stroke="#2b3a42" stroke-width="3" transform="rotate(${ang(i)})"/>`).join('')}<g class="needle"><path d="M-4 0L0 -78L4 0Z" fill="#c9503f"/></g><circle r="9" fill="#2b3a42"/></svg>${x.opts.map((o, i) => { const r = ang(i) * Math.PI / 180; return `<button class="mark${long ? ' pinm' : ''}" data-k="${i}"${long ? ' tabindex="-1" aria-hidden="true"' : ''} style="left:${50 + Math.sin(r) * 41}%;top:${82 - Math.cos(r) * 74}%">${long ? i + 1 : esc(o.t)}</button>`; }).join('')}</div>${long ? `<div class="scale">${x.opts.map((o, i) => `<button class="mark" data-k="${i}"><b>${i + 1}</b><span>${esc(o.t)}</span></button>`).join('')}</div>` : ''}<button class="btn pri lockit" disabled>${icon('lock')}고정</button></div>`;
  const nd = $('.needle', host), dial = $('.dial', host), btn = $('.lockit', host), marks = $$('.mark', host), paint = (i, c2) => marks.forEach((m) => { if (Number(m.dataset.k) === i) m.classList.add(c2); });
  c.loop((dt) => { v += ((goal - a) * 90 - v * 11) * dt; a += v * dt; nd.setAttribute('transform', `rotate(${(a + (busy ? 0 : Math.sin(performance.now() / 90) * 0.7)).toFixed(2)})`); });
  const set = (i) => { if (busy || i === k) return; k = i; goal = ang(i); btn.disabled = false; marks.forEach((m) => m.setAttribute('aria-pressed', Number(m.dataset.k) === i)); c.sfx('tick'); };
  const near = (e) => { const r = dial.getBoundingClientRect(), d = Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height * 0.82 - e.clientY) * 180 / Math.PI; let b = 0; for (let i = 1; i < n; i++) if (Math.abs(ang(i) - d) < Math.abs(ang(b) - d)) b = i; set(b); };
  let down = false; dial.addEventListener('pointerdown', (e) => { if (e.target.closest('.mark')) return; down = true; dial.setPointerCapture?.(e.pointerId); near(e); }); dial.addEventListener('pointermove', (e) => down && near(e)); for (const ev of ['pointerup', 'pointercancel']) dial.addEventListener(ev, () => { down = false; });
  host.firstElementChild.addEventListener('click', (e) => { const m = e.target.closest('.mark'); if (m) set(Number(m.dataset.k)); });
  const end = async () => { if (busy) return; busy = true; timer.stop(); const good = x.opts[k]?.ok; paint(x.opts.findIndex((o) => o.ok), 'ok'); if (!good && k >= 0) paint(k, 'no'); c.face(good ? 'happy' : 'hurt'); c.sfx(good ? 'good' : 'bad'); await c.wait(0.9); c.done(k); };
  const timer = c.bar(x.sec + c.read, end); btn.addEventListener('click', end); c.key((e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { set(Math.max(0, Math.min(n - 1, k + d))); return true; } });
};

VIEW.safe = (host, x, c) => { // 다이얼을 돌려 답을 맞춘다. 틀리면 맞은 개수만 알려 준다
  let tries = Math.min(x.tries, Math.max(1, Number(c.draft[0]) || 1)), busy = false; const v = x.dials.map((d, i) => Math.min(d.opts.length - 1, Math.max(0, Number(c.draft[i + 1]) || 0)));
  host.innerHTML = `<div class="g-safe"><div class="door">${x.dials.map((d, i) => `<div class="dl"><p>${esc(d.cue)}</p><div class="dv"><button data-i="${i}" data-d="-1" aria-label="${i + 1}번 다이얼 앞으로">${icon('left')}</button><output aria-live="polite"></output><button data-i="${i}" data-d="1" aria-label="${i + 1}번 다이얼 뒤로">${icon('right')}</button></div></div>`).join('')}</div><p class="tellme" role="status"></p><button class="btn pri open">열기</button></div>`;
  const O = $$('output', host), say = $('.tellme', host), draw = () => { O.forEach((o, i) => { o.textContent = x.dials[i].opts[v[i]].t; }); }, left = () => `열 기회 ${x.tries - tries + 1}번`; say.textContent = left(); draw();
  host.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-d]'); if (busy) return;
    if (b) { const i = Number(b.dataset.i), n = x.dials[i].opts.length; v[i] = (v[i] + Number(b.dataset.d) + n) % n; c.sfx('tick'); draw(); anim(O[i], [{ transform: `translateX(${Number(b.dataset.d) * 14}px)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], 120, { fill: 'none' }); return c.keep([tries, ...v]); }
    if (!e.target.closest('.open')) return; const ok = x.dials.filter((d, i) => d.opts[v[i]].ok).length, good = ok === x.dials.length;
    if (!good && tries < x.tries) { tries++; c.sfx('miss'); c.face('hint'); say.textContent = `${x.dials.length}개 가운데 ${ok}개 맞음. ${left()}`; shake($('.door', host)); return c.keep([tries, ...v]); }
    busy = true; $$('.dl', host).forEach((d, i) => { const r = x.dials[i].opts; d.classList.add(r[v[i]].ok ? 'ok' : 'no'); if (!r[v[i]].ok) O[i].textContent = r.find((o) => o.ok).t; }); $('.door', host).classList.toggle('opened', good); say.textContent = good ? '열림' : `${ok}개 맞음`; c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(1.1); c.done({ v, tries });
  });
};

const ARM = ['M20 20V-1', 'M20 20H41', 'M20 20V41', 'M20 20H-1']; // 위, 오른쪽, 아래, 왼쪽
VIEW.pipe = (host, x, c) => { // 관을 돌려 샘에서 답까지 잇는다. 이어진 관은 바로 파랗게 보인다
  const rot = x.cells.map((o, i) => (c.draft.length === x.cells.length ? Number(c.draft[i]) || 0 : o.r)); let busy = false, F;
  host.innerHTML = `<div class="g-pipe" style="--w:${x.W}">${x.cue ? `<p class="cue">${esc(x.cue)}</p>` : ''}<div class="rig"><div class="valve"><span style="grid-column:${x.start + 1}">샘</span></div><div class="grid2">${x.cells.map((o, i) => `<button class="pc" data-i="${i}" aria-label="${Math.floor(i / x.W) + 1}줄 ${i % x.W + 1}칸 관 돌리기"><svg viewBox="0 0 40 40" aria-hidden="true"><g>${['a', 'b'].map((k) => `<path class="${k}" d="${SHAPE[o.k].map((d) => ARM[d]).join('')}"/>`).join('')}</g></svg></button>`).join('')}</div><div class="ends">${x.ends.map((e, k) => `<span style="grid-column:${e + 1}" data-k="${k}"><b>${k + 1}</b></span>`).join('')}</div></div><ol class="tanks">${x.opts.map((o, k) => `<li data-k="${k}"><b>${k + 1}</b><span>${esc(o.t)}</span></li>`).join('')}</ol><button class="btn pri open" disabled>물길 열기</button></div>`;
  const P = $$('.pc', host), btn = $('.open', host), turn = [...rot];
  const draw = () => { F = flow(x, rot.map((r) => r % 4)); P.forEach((p, i) => { $('g', p).style.transform = `rotate(${turn[i] * 90}deg)`; p.classList.toggle('wet', F.wet.has(i)); }); $$('.ends span,.tanks li', host).forEach((e) => e.classList.toggle('on', F.out.includes(Number(e.dataset.k)))); btn.disabled = busy || F.out.length !== 1; btn.textContent = F.out.length > 1 ? '한 곳에만 이으세요' : F.out.length ? `${F.out[0] + 1}번으로 물길 열기` : '물길 열기'; };
  host.addEventListener('click', async (e) => {
    const b = e.target.closest('.pc'); if (busy) return; if (b) { const i = Number(b.dataset.i); rot[i] = (rot[i] + 1) % 4; turn[i]++; c.sfx('tick'); draw(); return c.keep(rot); }
    if (!e.target.closest('.open') || btn.disabled) return; busy = true; const k = F.out[0], good = x.opts[k].ok; draw(); $('.g-pipe', host).classList.add('run'); c.sfx('high'); await c.wait(0.7); $$('.tanks li', host).forEach((l, i) => { if (x.opts[i].ok) l.classList.add('ok'); else if (i === k) l.classList.add('no'); }); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(0.9); c.done(k);
  }); draw();
};

VIEW.cipher = (host, x, c) => { // 넣은 말의 글자마다 단서가 돌아온다
  const n = x.key.length, said = c.draft.filter((t) => norm(t).length === n).slice(0, x.tries - 1); let busy = false;
  host.innerHTML = `<form class="g-cipher">${x.cue ? `<p class="cue">${esc(x.cue)}</p>` : ''}<div class="rows"></div><ul class="keyl"><li><i class="k2"></i>맞음</li><li><i class="k1"></i>소리 일부</li><li><i class="k0"></i>다른 자리</li></ul><p class="tellme" role="status"></p><div class="put">${field(`${n}글자 답`, 16)}<button class="btn pri">입력</button></div></form>`;
  const f = $('form', host), inp = $('input', host), say = $('.tellme', host);
  const draw = () => { $('.rows', host).innerHTML = Array.from({ length: x.tries }, (_, r) => { const t = said[r] ? [...norm(said[r])] : [], k = t.length ? clue(x.key, said[r]) : []; return `<div class="cr${r === said.length ? ' at' : ''}">${Array.from({ length: n }, (_, i) => `<b class="${k[i] === undefined ? '' : `k${k[i] < 0 ? 'x' : k[i]}`}">${esc(t[i] ?? '')}</b>`).join('')}</div>`; }).join(''); };
  const end = async (good, v) => { busy = true; inp.readOnly = true; draw(); if (!good) say.textContent = `답: ${x.key}`; c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(1.2); c.done({ v, tries: said.length }); };
  f.addEventListener('submit', (e) => {
    e.preventDefault(); if (busy) return; const v = norm(inp.value); if (v.length !== n) { say.textContent = `${n}글자로 씁니다.`; shake(inp); return; }
    said.push(v); inp.value = ''; if (v === x.key) return end(true, v); if (said.length >= x.tries) return end(false, v); c.sfx('miss'); c.face('hint'); say.textContent = `${x.tries - said.length}번 남음`; draw(); c.keep(said);
  }); say.textContent = said.length ? `${x.tries - said.length}번 남음` : `${n}글자`; draw(); focus(inp);
};

VIEW.cross = (host, x, c) => { // 이름을 고르고 답을 넣는다. 겹치는 글자는 함께 채워진다
  const cell = new Map(), id = (a, b) => `${a},${b}`, spots = x.words.map((w) => [...w.key].map((_, i) => id(w.x + (w.dir ? 0 : i), w.y + (w.dir ? i : 0)))), head = new Map(); let at = 0, busy = false; x.words.forEach((w, i) => head.set(id(w.x, w.y), [...(head.get(id(w.x, w.y)) ?? []), i + 1]));
  c.draft.forEach((t) => { const [k, ch] = t.split('='); if (spots.some((s) => s.includes(k)) && ch) cell.set(k, [...ch][0]); });
  const all = new Set(spots.flat()), word = (i) => spots[i].map((k) => cell.get(k) ?? ' ').join(''), full = (i) => spots[i].every((k) => cell.has(k));
  host.innerHTML = `<form class="g-cross"><div class="cg" style="--w:${x.W};--h:${x.H}">${[...all].map((k) => { const [a, b] = k.split(',').map(Number); return `<span class="cc" data-k="${k}" style="grid-area:${b + 1}/${a + 1}">${head.has(k) ? `<small>${head.get(k).join('·')}</small>` : ''}<b></b></span>`; }).join('')}</div><div class="side"><div class="tabs">${x.words.map((w, i) => `<button type="button" class="tab" data-i="${i}">${i + 1} ${w.dir ? '세로' : '가로'}</button>`).join('')}</div><div class="q2"></div><p class="tellme" role="status"></p><div class="put">${field('이름', 16)}<button class="btn put2">넣기</button></div><button type="button" class="btn pri send">제출</button></div></form>`;
  const f = $('form', host), inp = $('input', host), say = $('.tellme', host);
  const draw = () => { $$('.cc', host).forEach((e) => { $('b', e).textContent = cell.get(e.dataset.k) ?? ''; e.classList.toggle('at', spots[at].includes(e.dataset.k)); }); $$('.tab', host).forEach((t, i) => { t.setAttribute('aria-pressed', i === at); t.classList.toggle('full', full(i)); }); const w = x.words[at]; $('.q2', host).textContent = w.cue; inp.setAttribute('aria-label', `${at + 1}번 이름, ${w.key.length}글자`); inp.placeholder = `${w.key.length}글자`; const d = x.words.filter((_, i) => full(i)).length; $('.send', host).textContent = `제출 ${d} / ${x.words.length}`; $('.send', host).disabled = busy || !d; };
  const pick = (i) => { at = i; inp.value = full(i) ? word(i) : ''; say.textContent = ''; draw(); focus(inp); };
  const put = () => { const v = norm(inp.value), w = x.words[at]; if ([...v].length !== w.key.length) { say.textContent = `${w.key.length}글자로 씁니다.`; shake(inp); return false; } [...v].forEach((ch, i) => cell.set(spots[at][i], ch)); c.sfx('thud'); c.keep([...cell].map(([k, ch]) => `${k}=${ch}`)); return true; };
  f.addEventListener('submit', (e) => { e.preventDefault(); if (busy || !put()) return; const n = x.words.findIndex((_, i) => !full(i)); if (n >= 0) pick(n); else { inp.value = ''; say.textContent = '모두 채웠습니다.'; draw(); } });
  host.addEventListener('click', async (e) => {
    if (busy) return; const t = e.target.closest('.tab'), k = e.target.closest('.cc')?.dataset.k; if (t) return pick(Number(t.dataset.i)); if (k) { const l = spots.flatMap((s, i) => (s.includes(k) ? [i] : [])); return pick(l.find((i) => i > at) ?? l[0]); }
    if (!e.target.closest('.send')) return; if (norm(inp.value) && !full(at) && !put()) return; busy = true; inp.readOnly = true; const got = x.words.map((_, i) => word(i)), good = got.every((v, i) => v === x.words[i].key); draw();
    x.words.forEach((w, i) => { if (got[i] !== w.key) spots[i].forEach((s, j) => { if (cell.get(s) !== w.key[j]) { const b = $(`.cc[data-k="${s}"]`, host); $('b', b).textContent = w.key[j]; b.classList.add('no'); } }); }); $$('.cc:not(.no)', host).forEach((b) => b.classList.add('ok')); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(1.6); c.done(got);
  }); draw();
};
