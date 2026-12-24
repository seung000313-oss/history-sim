// 몸을 움직이는 놀이. host에 그리고 c.done(답)을 한 번 부른다. 화면의 인물은 그 시대의 복장을 입고 직접 움직인다
import { $, $$, esc, icon, anim } from './ui.js';
import { chibi, dress } from './art.js';
export const VIEW = {};
const pct = (v) => v + '%';
const ready = (host, fn) => { const b = document.createElement('button'); b.className = 'btn skip'; b.textContent = '다 읽었습니다'; b.addEventListener('click', fn); host.firstElementChild.append(b); return b; }; // 읽는 시간을 건너뛴다


VIEW.climb = (host, x, c) => { // 발판을 골라 뛰어오른다. 틀리면 발판이 무너지고 그물이 받아 준다
  const picks = []; let i = 0, busy = false, timer;
  host.innerHTML = `<div class="g-climb"><div class="poles"></div><p class="cue"></p><div class="planks"></div><div class="net"></div><div class="base"></div><div class="hero">${chibi(c.mate)}</div><ol class="floors" aria-hidden="true">${x.steps.map(() => '<li></li>').join('')}</ol></div>`;
  const hero = $('.hero', host), planks = $('.planks', host), poles = $('.poles', host), floors = $$('.floors li', host);
  const show = () => {
    const s = x.steps[i]; busy = false; $('.cue', host).textContent = s.cue; host.dataset.step = i;
    planks.innerHTML = s.opts.map((o, k) => `<button class="plank" data-k="${k}"><span>${esc(o.t)}</span></button>`).join(''); planks.style.setProperty('--n', s.opts.length);
    anim(planks, [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 260); hero.getAnimations().forEach((a) => a.cancel());
    timer = c.bar(x.sec + (i ? 0 : c.read), () => pick(-1));
  };
  const pick = async (k) => {
    if (busy) return; busy = true; timer.stop(); picks[i] = k;
    const s = x.steps[i], good = s.opts[k]?.ok, b = $$('.plank', host), right = b[s.opts.findIndex((o) => o.ok)], to = b[k] ?? null, H = hero.getBoundingClientRect(), at = (n) => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2 - H.left - H.width / 2, r.top - H.bottom + 6]; };
    if (to) { c.sfx('hop'); const [dx, dy] = at(to); await anim(hero, [{ transform: 'none' }, { transform: `translate(${dx * 0.6}px,${dy - 46}px)`, offset: 0.6 }, { transform: `translate(${dx}px,${dy}px)` }], 420, { easing: 'cubic-bezier(.3,.7,.5,1)' }); if (c.dead) return; }
    if (good) { to.classList.add('ok'); c.sfx('good'); floors[i].className = 'ok'; c.face('happy'); } else {
      c.sfx('bad'); c.face('hurt'); floors[i].className = 'no'; right.classList.add('ok');
      if (to) { const [dx, dy] = at(to); to.classList.add('no'); anim(to, [{ transform: 'none' }, { transform: 'translateY(16px) rotate(9deg)', offset: 0.25 }, { transform: 'translateY(420px) rotate(80deg)', opacity: 0 }], 700, { easing: 'ease-in' }); await anim(hero, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx}px,${dy}px) rotate(-10deg)`, offset: 0.2 }, { transform: `translate(${dx * 0.8}px,14px) rotate(24deg)`, offset: 0.7 }, { transform: `translate(${dx * 0.5}px,-26px) rotate(0)`, offset: 0.86 }, { transform: 'none' }], 1000, { easing: 'ease-in' }); }
      await c.wait(0.7); if (c.dead) return;
    }
    if (++i >= x.steps.length) { await c.wait(0.35); return c.done(picks); }
    if (good) { poles.style.backgroundPositionY = i * 60 + 'px'; await anim(hero, [{ transform: getComputedStyle(hero).transform }, { transform: 'none' }], 300); if (c.dead) return; }
    c.face('calm'); show();
  };
  planks.addEventListener('click', (e) => { const b = e.target.closest('.plank'); if (b) pick(Number(b.dataset.k)); }); show();
};

VIEW.crane = (host, x, c) => { // 좌우로 오가는 훅을 때맞춰 내린다
  host.innerHTML = `<div class="g-crane"><div class="rail"></div><div class="trolley"><i class="rope"></i><b class="hook"></b></div><div class="opmate">${chibi(c.mate)}</div><div class="crates" style="--n:${x.opts.length}">${x.opts.map((o, i) => `<div class="crate" data-k="${i}"><span>${esc(o.t)}</span></div>`).join('')}</div><button class="btn drop">${icon('down')}내리기</button></div>`;
  const tr = $('.trolley', host), rope = $('.rope', host), box = $$('.crate', host), G = host.firstElementChild; let t = 0, busy = false; const n = x.opts.length, mid = (i) => (i + 0.5) / n * 100;
  const place = () => { const u = 50 + 46 * Math.sin(t); tr.style.left = pct(u); host.dataset.x = u.toFixed(1); return u; }; place();
  c.loop((dt) => { if (!busy) { t += dt * 1.15; const u = place(); box.forEach((b, i) => b.classList.toggle('aim', Math.abs(u - mid(i)) < 42 / n)); } });
  const timer = c.bar(x.sec + c.read, () => { if (!busy) { busy = true; c.done(-1); } });
  const drop = async () => {
    if (busy) return; busy = true; const u = place(), k = box.findIndex((_, i) => Math.abs(u - mid(i)) < 42 / n), deep = Math.max(60, (box[0].getBoundingClientRect().top - tr.getBoundingClientRect().top) - 22); c.sfx('tick');
    await anim(rope, [{ height: '26px' }, { height: deep + 'px' }], 420, { easing: 'ease-in' }); if (c.dead) return;
    if (k < 0) { c.sfx('miss'); await anim(rope, [{ height: deep + 'px' }, { height: '26px' }], 300); if (!c.dead) busy = false; return; }
    timer.stop(); c.sfx('thud'); const good = x.opts[k].ok, up = -deep * 0.72; c.face(good ? 'happy' : 'hurt');
    anim(rope, [{ height: deep + 'px' }, { height: deep * 0.28 + 'px' }], 620); box[k].classList.add(good ? 'ok' : 'no');
    await anim(box[k], [{ transform: 'none' }, { transform: `translateY(${up}px)` }], 620); if (c.dead) return; c.sfx(good ? 'good' : 'bad');
    if (!good) { anim(box[k], [{ transform: `translateY(${up}px)` }, { transform: 'translateY(10px) rotate(7deg)' }], 340, { easing: 'ease-in' }); box[x.opts.findIndex((o) => o.ok)].classList.add('ok'); }
    await c.wait(0.8); c.done(k);
  };
  G.addEventListener('click', (e) => { if (!e.target.closest('button')) drop(); }); $('.drop', host).addEventListener('click', drop); c.key((e) => e.key === ' ' && !e.target.closest?.('button') && (drop(), true));
};

VIEW.arrow = (host, x, c) => { // 지나가는 과녁을 겨누어 화살을 쏜다. 빗나가면 다시 쏜다
  const n = x.opts.length, GAP = 172, all = n * GAP, FLY = 0.24, V = 96; let t = 0, busy = false; host.innerHTML = `<div class="g-arrow"><div class="line2">${x.opts.map((o, i) => `<div class="mark2" data-k="${i}"><i></i><span>${esc(o.t)}</span></div>`).join('')}</div><i class="shaft"></i><div class="hero">${chibi(c.mate)}</div><button class="btn pri shoot">쏘기</button></div>`;
  const G = host.firstElementChild, M = $$('.mark2', host), shaft = $('.shaft', host), at = (i, s) => ((i * GAP - s * V) % all + all) % all - GAP, under = (s) => M.findIndex((_, i) => Math.abs(at(i, s) - G.clientWidth / 2 + 72) < 62);
  const place = () => { M.forEach((m, i) => { m.style.transform = `translateX(${at(i, t).toFixed(1)}px)`; }); host.dataset.k = under(t + FLY); }; place(); c.loop((dt) => { if (!busy) { t += dt; place(); } }); const timer = c.bar(x.sec + c.read, () => { if (!busy) { busy = true; c.done(-1); } });
  const shoot = async () => {
    if (busy) return; busy = true; const k = under(t + FLY), from = t, up = shaft.getBoundingClientRect().top - M[0].getBoundingClientRect().top - 24; c.sfx('pull'); shaft.classList.add('go'); const off = c.loop((dt) => { t = Math.min(from + FLY, t + dt); place(); }); await anim(shaft, [{ transform: 'none' }, { transform: `translateY(${-(k < 0 ? up + 160 : up)}px)` }], FLY * 1000, { easing: 'linear' }); off(); if (c.dead) return;
    if (k < 0) { c.sfx('miss'); shaft.getAnimations().forEach((a) => a.cancel()); shaft.classList.remove('go'); busy = false; return; } timer.stop(); const good = x.opts[k].ok; M[k].classList.add(good ? 'ok' : 'no'); c.sfx('thud'); await c.wait(0.12); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(0.9); c.done(k);
  };
  G.addEventListener('click', shoot); c.key((e) => e.key === ' ' && !e.target.closest?.('button') && (shoot(), true));
};

VIEW.gate = (host, x, c) => { // 말을 타듯 달리며 세 문 가운데 하나로 들어간다
  const got = []; let i = 0, lane = 1, p = 0, chose = false, busy = true, wait = c.read; host.innerHTML = `<div class="g-gate"><p class="cue"></p><div class="way3"></div><div class="doors"></div><div class="hero">${chibi(c.mate)}</div></div>`;
  const G = host.firstElementChild, D = $('.doors', host), hero = $('.hero', host), cue = $('.cue', host); hero.style.left = '50%';
  const show = () => { const s = x.steps[i]; cue.textContent = s.cue; D.innerHTML = s.opts.map((o, k) => `<button class="door3" data-k="${k}"><span>${esc(o.t)}</span></button>`).join(''); p = 0; chose = false; busy = false; host.dataset.step = i; pose(); };
  const pose = () => { const u = Math.min(1, p), far = G.clientHeight - 150 - cue.offsetHeight - D.offsetHeight; D.style.transform = `translateY(${Math.max(0, far) * u * u}px)`; };
  const go = (k) => { if (busy || k < 0 || k > 2) return; lane = k; chose = true; hero.style.left = (k + 0.5) / 3 * 100 + '%'; $$('.door3', host).forEach((d, j) => d.setAttribute('aria-pressed', j === k)); c.sfx('hop'); };
  const enter = async () => { busy = true; const k = chose ? lane : -1, l = $$('.door3', host), s = x.steps[i], good = !!s.opts[k]?.ok; got[i] = k; l[s.opts.findIndex((o) => o.ok)].classList.add('ok'); if (!good && k >= 0) l[k].classList.add('no'); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); if (good) anim(hero, [{ transform: 'none' }, { transform: 'translateY(-46px)' }, { transform: 'none' }], 420); else anim(hero, [{ transform: 'none' }, { transform: 'translateY(16px) rotate(-14deg)' }, { transform: 'none' }], 500); await c.wait(good ? 0.55 : 1.1); if (c.dead) return; if (++i >= 3) return c.done(got); show(); };
  c.loop((dt) => { if (busy || (wait -= dt) > 0) return; const stop = c.calm && !chose; if (!stop || p < 0.45) p += dt / (chose ? 1.1 : x.sec); pose(); if (p >= 1) enter(); });
  D.addEventListener('click', (e) => { const b = e.target.closest('.door3'); if (b) { wait = 0; go(Number(b.dataset.k)); } }); c.key((e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { go(Math.max(0, Math.min(2, lane + d))); return true; } }); show();
};

VIEW.catch = (host, x, c) => { // 세 줄로 떨어지는 기와 가운데 맞는 것만 받는다
  const got = new Set(), slow = c.calm ? 1.7 : 1; let lane = 1, t = -c.read, over = false; host.innerHTML = `<div class="g-catch">${x.items.map((o, i) => `<div class="tile3" data-i="${i}" style="left:${o.lane * 33.3 + 0.6}%"><span>${esc(o.t)}</span></div>`).join('')}<div class="hero"><i class="tray"></i>${chibi(c.mate)}</div><div class="lanes">${['왼쪽', '가운데', '오른쪽'].map((n, i) => `<button data-l="${i}" aria-label="${n}으로 옮기기">${icon(['left', 'up', 'right'][i])}</button>`).join('')}</div></div>`;
  const G = host.firstElementChild, T = $$('.tile3', host), hero = $('.hero', host), done = x.items.map(() => false), move = (k) => { if (over) return; lane = Math.max(0, Math.min(2, k)); hero.style.left = (lane + 0.5) / 3 * 100 + '%'; host.dataset.lane = lane; c.sfx('tick'); }; hero.style.left = '50%'; host.dataset.lane = 1; const skip = ready(host, () => { if (t < 0) t = 0; });
  const end = async () => { if (over) return; over = true; await c.wait(0.6); c.done([...got]); };
  c.loop((dt) => { if (over) return; t += dt; if (t >= 0) skip.remove(); host.dataset.t = t.toFixed(2); const floor = G.clientHeight - 168; T.forEach((e, i) => { if (done[i]) return; const o = x.items[i], u = (t - o.at * slow) / (x.fall * slow); e.style.visibility = u < 0 ? 'hidden' : 'visible'; if (u < 0) return; e.style.transform = `translateY(${u * floor - (1 - u) * e.offsetHeight}px)`; if (u < 1) return; done[i] = true; const hit = o.lane === lane, good = hit === o.ok; if (hit) got.add(i); e.classList.add(good ? 'ok' : 'no', hit ? 'hit' : 'fall'); c.sfx(good ? (hit ? 'good' : 'tick') : 'bad'); if (hit || !good) c.face(good ? 'happy' : 'hurt'); c.after(0.7, () => { e.style.visibility = 'hidden'; }); }); if (done.every(Boolean)) end(); });
  G.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const r = G.getBoundingClientRect(); move(Math.floor((e.clientX - r.left) / r.width * 3)); }); $('.lanes', host).addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (b) move(Number(b.dataset.l)); }); c.key((e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { move(lane + d); return true; } });
};

VIEW.belt = (host, x, c) => { // 다가오는 짐을 배에 싣거나 내린다
  const out = []; let i = -1, p = 0, busy = true, drag = null, card, wait = c.read;
  host.innerHTML = `<div class="g-belt"><div class="road"><div class="stripes"></div></div><div class="lot"></div><div class="bins"><button class="bin yes" data-v="1">${icon('left')}<b>싣기</b></button><span class="left"></span><button class="bin nope" data-v="0"><b>내리기</b>${icon('right')}</button></div></div>`;
  const lot = $('.lot', host), left = $('.left', host), skip = ready(host, () => { if (wait > 0) wait = 0.001; });
  const next = () => { skip.remove(); i++; if (i >= x.items.length) return c.done(out); left.textContent = `${i + 1}/${x.items.length}`; lot.innerHTML = `<div class="parcel"><span>${esc(x.items[i].t)}</span></div>`; card = lot.firstElementChild; p = 0; busy = false; drag = null; host.dataset.i = i; };
  const pose = (dx = 0) => { const s = 0.42 + 0.58 * Math.min(1, p * 1.7); card.style.transform = `translate(${dx}px,${(1 - Math.min(1, p * 1.7)) * -46}%) scale(${s}) rotate(${dx / 14}deg)`; card.style.setProperty('--late', p); };
  const judge = async (v) => { if (busy) return; busy = true; out[i] = v; const good = v === x.items[i].ok; card.classList.add(good ? 'ok' : 'no'); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); const to = v === undefined ? 0 : v ? -1 : 1; await anim(card, [{ transform: card.style.transform }, { transform: `translate(${to * 120}%,${v === undefined ? 90 : 50}%) scale(.6) rotate(${to * 24}deg)`, opacity: 0 }], good ? 260 : 620, { easing: 'ease-in' }); if (!c.dead) next(); };
  c.loop((dt) => { if (wait > 0) { wait -= dt; if (wait <= 0 || i < 0 && c.calm) { wait = 0; next(); } return; } if (busy) return; if (!c.calm) p += dt / (x.sec); else p = Math.min(0.7, p + dt / 2); if (!drag) pose(); if (p >= 1) judge(undefined); });
  lot.addEventListener('pointerdown', (e) => { if (!busy) { drag = [e.clientX, 0]; lot.setPointerCapture?.(e.pointerId); } }); lot.addEventListener('pointermove', (e) => { if (drag && !busy) { drag[1] = e.clientX - drag[0]; pose(drag[1]); } });
  for (const ev of ['pointerup', 'pointercancel']) lot.addEventListener(ev, () => { if (!drag) return; const d = drag[1]; drag = null; if (Math.abs(d) > 46 && ev === 'pointerup') judge(d < 0); });
  $('.bins', host).addEventListener('click', (e) => { const b = e.target.closest('.bin'); if (b) judge(b.dataset.v === '1'); }); c.key((e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { judge(e.key === 'ArrowLeft'); return true; } });
};

VIEW.fire = (host, x, c) => { // 떠오르는 불씨 가운데 틀린 것만 끈다
  const hit = new Set(), n = x.items.length, rise = x.rise * (c.calm ? 1.8 : 1), gap = rise / x.rise; let t = -c.read, over = false;
  host.innerHTML = `<div class="g-fire">${x.items.map((o, i) => `<button class="ember" data-i="${i}" style="left:${o.lane * 33.3 + 0.6}%"><i class="fl"></i><span>${esc(o.t)}</span></button>`).join('')}<div class="ground"></div></div>`;
  const skip = ready(host, () => { if (t < 0) t = 0; }), G = host.firstElementChild, es = $$('.ember', host), gone = x.items.map(() => false); let H = G.clientHeight;
  c.loop((dt) => { if (over) return; t += dt; if (t >= 0) skip.remove(); H = G.clientHeight; host.dataset.t = t.toFixed(2); let live = 0; es.forEach((e, i) => { const u = (t - x.items[i].at * gap) / rise; if (u < 1) live++; if (gone[i]) return; if (u >= 1) { gone[i] = true; e.classList.add('out'); e.disabled = true; if (!x.items[i].ok) { e.classList.add('no'); c.sfx('miss'); c.face('hurt'); } return; } e.style.visibility = u < 0 ? 'hidden' : 'visible'; e.style.transform = `translateY(${H - Math.max(0, u) * (H + e.offsetHeight) }px)`; }); if (!live) end(); });
  const end = async () => { if (over) return; over = true; await c.wait(0.5); c.done([...hit]); };
  G.addEventListener('pointerdown', (e) => { const b = e.target.closest('.ember'); if (b) put(Number(b.dataset.i)); }); G.addEventListener('click', (e) => { const b = e.target.closest('.ember'); if (b && e.detail === 0) put(Number(b.dataset.i)); });
  const put = (i) => { if (over || gone[i]) return; gone[i] = true; hit.add(i); const e = es[i], good = !x.items[i].ok; e.disabled = true; e.classList.add(good ? 'ok' : 'no', 'hit'); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); if (gone.every(Boolean)) end(); };
};

VIEW.patrol = (host, x, c) => { // 지도를 걸어 다니며 맞는 서류를 줍는다. 호랑이를 만나면 입구로 돌아간다
  const W = 8, H = 8, got = new Set(), me = { x: 0, y: H - 1 }; let busy = false, path = [], step = 0, t = 0, safe = 0, over = false;
  const cell = (o) => `left:${o.x * 100 / W}%;top:${o.y * 100 / H}%`;
  host.innerHTML = `<div class="g-patrol"><div class="yard" tabindex="0" aria-label="마을">${x.items.map((o, i) => `<button class="doc" data-i="${i}" style="${cell(o)}" aria-label="${i + 1}번 문서">${i + 1}</button>`).join('')}${x.carts.map((y, i) => `<div class="cart" data-c="${i}" style="top:${y * 100 / H}%">${CART}</div>`).join('')}<div class="me" style="${cell(me)}">${chibi(c.mate)}</div></div><div class="legend"><ol>${x.items.map((o, i) => `<li data-i="${i}"><b>${i + 1}</b><span>${esc(o.t)}</span></li>`).join('')}</ol><button class="btn pri give">제출</button></div></div>`;
  const yard = $('.yard', host), man = $('.me', host), carts = $$('.cart', host), li = $$('.legend li', host), doc = $$('.doc', host);
  const cx = (i) => { const u = (t * 0.17 + i * 0.5) % 2; return (u < 1 ? u : 2 - u) * (W - 1); };
  const put = () => { man.style.left = me.x * 100 / W + '%'; man.style.top = me.y * 100 / H + '%'; host.dataset.me = me.x + ',' + me.y; const i = x.items.findIndex((o) => o.x === me.x && o.y === me.y); if (i >= 0) { got.has(i) ? got.delete(i) : got.add(i); const on = got.has(i); li[i].classList.toggle('on', on); doc[i].classList.toggle('on', on); c.sfx(on ? 'tap' : 'tick'); } };
  const move = (dx, dy) => { const nx = me.x + dx, ny = me.y + dy; if (over || nx < 0 || ny < 0 || nx >= W || ny >= H) return false; me.x = nx; me.y = ny; man.classList.toggle('flip', dx < 0); put(); return true; };
  c.loop((dt) => { if (over) return; t += dt; safe -= dt; carts.forEach((k, i) => { k.style.left = cx(i) * 100 / W + '%'; if (safe <= 0 && x.carts[i] === me.y && Math.abs(cx(i) - me.x) < 0.7) { safe = 1.2; path = []; me.x = 0; me.y = H - 1; c.sfx('bad'); c.face('hurt'); man.classList.add('bump'); c.after(0.4, () => man.classList.remove('bump')); man.style.left = '0%'; man.style.top = (H - 1) * 100 / H + '%'; host.dataset.me = '0,7'; } }); step -= dt; if (path.length && step <= 0) { step = 0.13; const [px, py] = path[0]; const dx = Math.sign(px - me.x), dy = Math.sign(py - me.y); if (dx) move(dx, 0); else if (dy) move(0, dy); if (me.x === px && me.y === py) path.shift(); } });
  yard.addEventListener('click', (e) => { const r = yard.getBoundingClientRect(), d = e.target.closest('.doc'), o = d ? x.items[d.dataset.i] : { x: Math.floor((e.clientX - r.left) / r.width * W), y: Math.floor((e.clientY - r.top) / r.height * H) }; if (o.x === me.x && o.y === me.y) return put(); path = route(o); });
  const route = (o) => { // 다른 문서를 밟지 않는 길을 찾는다
    const key = (a, b) => a + b * W, from = new Map([[key(me.x, me.y), null]]), q = [[me.x, me.y]], block = new Set(x.items.filter((d) => d.x !== o.x || d.y !== o.y).map((d) => key(d.x, d.y)));
    while (q.length) { const [a, b] = q.shift(); if (a === o.x && b === o.y) break; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy, k = key(nx, ny); if (nx < 0 || ny < 0 || nx >= W || ny >= H || from.has(k) || block.has(k)) continue; from.set(k, [a, b]); q.push([nx, ny]); } }
    const out = []; let at = [o.x, o.y]; while (at && from.has(key(...at)) && !(at[0] === me.x && at[1] === me.y)) { out.unshift(at); at = from.get(key(...at)); } return out; };
  $('.legend ol', host).addEventListener('click', (e) => { const l = e.target.closest('li'); if (l) $(`.doc[data-i="${l.dataset.i}"]`, host).click(); });
  c.key((e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { path = []; move(...d); return true; } });
  const end = async () => { if (over) return; over = true; timer.stop(); x.items.forEach((o, i) => li[i].classList.add(o.ok ? 'ok' : 'no')); const good = x.items.every((o, i) => o.ok === got.has(i)); c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(0.9); c.done([...got]); };
  const timer = c.bar(x.sec + c.read, end); $('.give', host).addEventListener('click', end); host.dataset.me = '0,7';
};
const CART = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 15l-2-8 8 3h10l8-3-2 8c3 4 2 16-11 19C7 31 6 19 9 15z" fill="#e8963a" stroke="#1b1a3a" stroke-width="2.200" stroke-linejoin="round"/><path d="M20 11v6M14 12l2 4M26 12l-2 4M7 22h5M33 22h-5M8 27l5-1M32 27l-5-1" stroke="#1b1a3a" stroke-width="2.200" stroke-linecap="round"/><circle cx="15" cy="20" r="1.800" fill="#1b1a3a"/><circle cx="25" cy="20" r="1.800" fill="#1b1a3a"/><path d="M15 25h10l-5 6z" fill="#fff"/><path d="M18 25h4l-2 2.500z" fill="#1b1a3a"/></svg>';

VIEW.stone = (host, x, c) => { // 이른 일부터 징검다리를 밟는다. 틀리면 물에 빠졌다가 돌아온다
  const tap = [], SPOT = [[27, 74], [70, 54], [28, 33], [70, 12]]; let at = 0, busy = false; host.innerHTML = `<div class="g-stone"><div class="water" aria-hidden="true"></div>${x.items.map((o, i) => `<button class="rock" data-k="${i}" style="left:${SPOT[i][0]}%;top:${SPOT[i][1]}%"><b></b><span>${esc(o.t)}</span></button>`).join('')}<div class="hero">${chibi(c.mate)}</div></div>`;
  const hero = $('.hero', host), R = $$('.rock', host), to = (e) => { const h = hero.getBoundingClientRect(), r = e.getBoundingClientRect(); return [r.left + r.width / 2 - h.left - h.width / 2, r.top - h.bottom + 14]; }; let pos = [0, 0]; const tr = (p, r = 0) => `translate(${p[0]}px,${p[1]}px) rotate(${r}deg)`;
  const end = async () => { busy = true; timer.stop(); const good = tap.length === 4 && at === 4; c.sfx(good ? 'win2' : 'miss'); await c.wait(0.8); c.done(tap); };
  const go = async (k) => { if (busy || R[k].classList.contains('ok')) return; busy = true; tap.push(k); const good = x.items[k].i === at, d = to(R[k]), p = [pos[0] + d[0], pos[1] + d[1]]; c.sfx('hop'); await anim(hero, [{ transform: tr(pos) }, { transform: tr([(pos[0] + p[0]) / 2, Math.min(pos[1], p[1]) - 40]) }, { transform: tr(p) }], 420); if (c.dead) return;
    if (good) { pos = p; R[k].classList.add('ok'); $('b', R[k]).textContent = ++at; c.sfx('good'); c.face('happy'); if (at === 4) return end(); } else { c.sfx('bad'); c.face('hurt'); R[k].classList.add('sink'); await anim(hero, [{ transform: tr(p) }, { transform: tr([p[0], p[1] + 34], 18), opacity: 0.2 }, { transform: tr(pos), opacity: 1 }], 800); if (c.dead) return; R[k].classList.remove('sink'); if (tap.length - at >= 4) return end(); } busy = false; };
  const timer = c.bar(x.sec + c.read, () => { if (!busy) end(); }); host.addEventListener('click', (e) => { const b = e.target.closest('.rock'); if (b) go(Number(b.dataset.k)); });
};

VIEW.guest = (host, x, c) => { // 잔치에 모인 다섯 사람 가운데 다른 시대의 이름표를 찾는다
  const e = x.era, who = Object.keys(c.cast), n = x.id.length * 7 + x.opts.length; let sel = -1, busy = false; const five = x.opts.map((_, i) => who[(n + i * 5) % who.length]);
  host.innerHTML = `<div class="g-guest"><div class="party">${dress(e, () => x.opts.map((o, i) => `<button class="gst" data-k="${i}" aria-pressed="false"><span class="fig3">${chibi(five[i])}</span><b>${esc(o.t)}</b></button>`).join(''))}</div><button class="btn pri out" disabled>손님을 고르십시오</button></div>`;
  const L = $$('.gst', host), btn = $('.out', host), end = async () => { if (busy) return; busy = true; timer.stop(); const good = !!x.opts[sel]?.ok; L[x.opts.findIndex((o) => o.ok)].classList.add('ok'); if (!good && sel >= 0) L[sel].classList.add('no'); btn.disabled = true; c.sfx(good ? 'good' : 'bad'); c.face(good ? 'happy' : 'hurt'); await c.wait(1); c.done(sel); };
  host.addEventListener('click', (ev) => { const b = ev.target.closest('.gst'); if (b && !busy) { sel = Number(b.dataset.k); L.forEach((l, i) => l.setAttribute('aria-pressed', i === sel)); btn.disabled = false; btn.textContent = '이 손님입니다'; c.sfx('tick'); } else if (ev.target.closest('.out')) end(); }); const timer = c.bar(x.sec + c.read, end);
};
