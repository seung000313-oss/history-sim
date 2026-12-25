// 때와 곳, 짝을 따지는 열 가지 놀이의 덤. 공용 손도 여기에 둔다
import { $, $$, anim } from './ui.js';
import { burst, mid } from './games1.js';
import * as P from './props.js';
export const FLAIR = {};
const GOLD = ['#ffd400', '#fff3c4', '#c9a24a'];
export const add = (G, cls, html = '', css = '') => { const e = document.createElement('span'); e.className = cls; e.setAttribute('aria-hidden', 'true'); e.innerHTML = html; e.style.cssText = css; G.append(e); return e; };
export const go = (e, frames, ms, o) => anim(e, frames, ms, { fill: 'none', ...o });
export const press = (e, fn) => { e.addEventListener('pointerdown', (v) => { v.stopPropagation(); fn(v); }); e.addEventListener('click', (v) => v.stopPropagation()); }; // 덤을 누른 것이 놀이판까지 번지지 않게 한다
export const quick = (c, top, word = '빠르다') => { const v = Math.round(top * Math.max(0, c.left - 0.25) / 0.75); if (v > 2) c.fun(word, v); }; // 남은 시간만큼

FLAIR.slot = (host, x, c, G) => { // 자리를 한 번에 정하면 점수. 맞히면 두루마리를 두드려 만다
  let n = 0; host.addEventListener('click', (e) => { if (e.target.closest('.gap3')) n++; }); c.hear('good', () => { if (n < 2) c.fun('망설임 없다', 14); quick(c, 16, '빠른 붓'); });
  c.end = async () => { const r = $('.roll3', host), t = add(G, 'tap8', '<b>두드려 말기</b>'); let k = 0; const h = r.offsetHeight, hit = (e) => { e.preventDefault(); if (k >= 7) return; k++; r.style.clipPath = `inset(-4px -10px ${k / 7 * 92}% -10px)`; r.style.translate = `0 ${k * 9}px`; c.sfx(k === 7 ? 'thud' : 'tick'); if (k === 7) c.fun('두루마리 정리', 30, [G.clientWidth / 2, r.offsetTop + 60]); }; r.style.animation = 'none'; G.addEventListener('pointerdown', hit); t.style.top = r.offsetTop + h + 6 + 'px';
    for (let i = 0; i < (c.calm ? 32 : 20) && k < 7 && !(i > 10 && !k); i++) await c.wait(0.1); if (k && k < 7) c.fun('덜 말렸다', k * 3); await c.wait(0.3); };
};

FLAIR.map = (host, x, c, G) => { // 걸어간 길에 놓인 엽전을 줍는다. 다른 고을을 거쳐 돌아가면 더 줍는다
  const land = $('.land6', host), man = $('.walk6', host), C = [[30, 18], [62, 26], [38, 40], [68, 48], [30, 56], [52, 62], [70, 70], [36, 78]].map(([a, b], i) => ({ a, b, e: add(land, 'coin6', i === 4 ? P.scroll() : P.coin(c.era), `left:${a}%;top:${b}%`), v: i === 4 ? 14 : 6, n: i === 4 ? '옛 지도' : '엽전' })); let P0 = [46, 97], n = 0;
  add(land, 'sail6', P.paperboat()); host.addEventListener('click', (e) => { if (!e.target.closest('[data-k]')) return; const to = [parseFloat(man.style.left), parseFloat(man.style.top)], [a, b] = P0, dx = to[0] - a, dy = to[1] - b, L = dx * dx + dy * dy; if (!L) return; for (const o of [...C]) { const u = Math.max(0, Math.min(1, ((o.a - a) * dx + (o.b - b) * dy) / L)), d = Math.hypot(a + dx * u - o.a, b + dy * u - o.b); if (d > 7) continue; C.splice(C.indexOf(o), 1); c.after(u * 0.4, () => { c.fun(++n > 3 ? '엽전 부자' : o.n, o.v, mid(o.e, G)); c.sfx('high'); go(o.e, [{ transform: 'none' }, { transform: 'translateY(-26px)', opacity: 0 }], 300).then(() => o.e.remove()); }); } P0 = to; });
  c.hear('good', () => { const [X, Y] = mid(man, G); c.fun('장승이 반긴다', 12, [X, Y - 30]); quick(c, 16, '축지법'); });
};

FLAIR.dig = (host, x, c, G) => { // 흙 속에 작은 유물이 넷 더 묻혀 있다. 조금만 걷고 알아보면 점수가 크다
  const soil = $('.soil', host), I = $$('i', soil), hid = [8, 16, 27, 31]; hid.forEach((i, k) => { I[i].dataset.f = k; }); const got = new Set();
  const see = () => hid.forEach((i, k) => { if (got.has(k) || !I[i].classList.contains('gone3')) return; got.add(k); const [X, Y] = mid(I[i], G), e = add(G, 'dug9', P.find(k), `left:${X}px;top:${Y}px`); c.paint(); c.fun(['뼈바늘', '토기 조각', '간돌검', '옥고리'][k], 8, [X, Y]); c.sfx('high'); go(e, [{ transform: 'translate(-50%,-50%) scale(.4)' }, { transform: 'translate(-50%,-90%) scale(1.4)', offset: 0.35 }, { transform: 'translate(-50%,-90%) scale(1.3)', offset: 0.7 }, { transform: 'translate(-50%,40px) scale(.6)', opacity: 0 }], 900).then(() => e.remove()); });
  let live = true; c.loop(() => { if (live) see(); }); c.hear('early', (left) => { live = false; if (left > 0.12) c.fun('척 보면 안다', Math.round(32 * left)); }); c.hear('good', () => quick(c, 16, '재빠른 붓'));
};

FLAIR.flip = (host, x, c, G) => { // 이어서 맞힐수록 점수가 커진다. 한 번도 안 틀리면 마무리 점수
  let run = 0, bad = 0; c.hear('good', () => { run++; c.fun(run > 1 ? `${run}짝 연속` : '짝', 5 + run * 3); if (run + bad >= 4 && !bad) c.fun('한 번에 외웠다', 14); }); c.hear('bad', () => { run = 0; bad++; });
  const K = $('.known', host); K?.addEventListener('pointerdown', () => quick(c, 14, '일찍 덮었다'));
  c.end = async () => { $$('.card3', host).forEach((e, i) => { go(e, [{ transform: 'none' }, { transform: `translateY(-${18 + (i % 3) * 8}px) rotateY(180deg)` }, { transform: 'rotateY(360deg)' }], 520 + i * 60); }); c.sfx('win2'); await c.wait(0.7); };
};

FLAIR.scale = (host, x, c, G) => { // 다 맞히면 저울이 흔들린다. 왼쪽과 오른쪽을 눌러 수평을 지킨다
  c.end = async () => { const b = $('.beam', host), arm = $('.arm', host), d = add(G, 'level9', '<b>수평 잡기</b><i><u></u></i><em>왼쪽</em><em>오른쪽</em>'), u = $('u', d); let a = 9, v = 0, t = 0, ok = 0, on = 0; b.scrollIntoView?.({ block: 'nearest' }); arm.style.transition = 'none'; d.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = d.getBoundingClientRect(); v += e.clientX < r.left + r.width / 2 ? -34 : 34; on++; c.sfx('tick'); }); const T = c.calm ? 4.5 : 3.2;
    const off = c.loop((dt) => { t += dt; v += (a * 1.7 + Math.sin(t * 2.6) * 16) * dt; v *= 1 - dt * 1.4; a = Math.max(-16, Math.min(16, a + v * dt)); if (Math.abs(a) >= 16) v = 0; if (Math.abs(a) < 5) ok += dt; arm.style.transform = `rotate(${a}deg)`; u.style.left = 50 + a * 3 + '%'; u.classList.toggle('hot', Math.abs(a) < 5); }); for (let i = 0; i < T * 10 && !(i > 14 && !on); i++) await c.wait(0.1); off(); const p = on ? Math.round(44 * Math.min(1, ok / (T * 0.8))) : 0; if (p) c.fun(p > 34 ? '흔들림 없다' : p > 18 ? '꽤 평평하다' : '기우뚱', p, b); arm.style.transform = 'none'; await c.wait(0.4); };
  c.hear('good', () => c.fun('바른 저울', 16));
};

FLAIR.pot = (host, x, c, G) => { // 이어 붙인 항아리를 물레에 올려 손가락으로 빙빙 돌리면 윤이 난다
  const w = add(G, 'wheel9', P.potter(['', '#b9804e', '#8fb7a4', '#f4f1e6', '#8f5a38', '#8f5a38', '#f4f1e6'][c.era])), jar = $('.jar', host); jar.after(w); c.hear('good', () => c.fun('틈 없이 붙였다', 18));
  c.end = async () => { const z = add(G, 'spin8', '<b>빙빙 돌려 윤내기</b>'), T = c.calm ? 40 : 28; let last = null, sum = 0; const mv = (e) => { e.preventDefault(); const [X, Y] = mid(jar, G), g = G.getBoundingClientRect(), a = Math.atan2(e.clientY - g.top - Y, e.clientX - g.left - X); if (last !== null) { let d = a - last; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; sum += Math.min(0.9, Math.abs(d)); } last = a; const k = Math.min(1, sum / 15); w.firstElementChild.style.transform = `scaleX(${Math.cos(sum * 1.4) > 0 ? 1 : -1})`; jar.style.filter = `brightness(${1 + k * 0.18}) saturate(${1 + k * 0.6})`; jar.style.scale = `${1 + Math.sin(sum * 3) * 0.03} 1`; }; z.addEventListener('pointermove', mv); z.addEventListener('pointerdown', mv); let was = 0;
    for (let i = 0; i < T && sum < 15 && !(i > 13 && sum < 0.5); i++) { await c.wait(0.1); if (sum - was > 2) { was = sum; c.sfx('tick'); } } z.remove(); const p = Math.round(40 * Math.min(1, sum / 15)); if (p > 3) c.fun(p > 36 ? '반들반들' : '은은한 윤', p, jar); burst(G, mid(jar, G), GOLD, 10, 70); await c.wait(0.4); };
};

FLAIR.search = (host, x, c, G) => { // 손을 떼지 않고 한 번에 긋거나, 첫 기회에 찾으면 점수
  let drag = false, moved = false, first = c.draft.length === 0; const L = $('.ltr', host); L.addEventListener('pointerdown', () => { drag = true; moved = false; }, true); L.addEventListener('pointermove', () => { if (drag) moved = true; }); addEventListener('pointerup', () => { drag = false; }, { once: true }); c.hear('bad', () => { first = false; });
  const m = add(G, 'moth9', P.butterfly()); let t = 0, gone = 0; c.paint(); c.loop((dt) => { t += dt; if ((gone -= dt) > 0) return; const a = L.offsetLeft - 14, b = L.offsetTop - 14, w = L.offsetWidth + 28, h = L.offsetHeight + 28, u = (t * 0.09) % 1 * 4, k = u % 1, p = [[a + w * k, b], [a + w, b + h * k], [a + w * (1 - k), b + h], [a, b + h * (1 - k)]][Math.floor(u)]; m.style.transform = `translate(${p[0]}px,${p[1] + Math.sin(t * 6) * 5}px)`; m.style.opacity = 1; }); let n = 0; press(m, () => { if (gone > 0 || n > 2) return; n++; gone = 2.4; m.style.opacity = 0; c.fun('나비', 6, m); c.sfx('high'); burst(G, mid(m, G), ['#f6e07a', '#fff', '#e8963a'], 7, 30); });
  c.hear('good', () => { if (moved) c.fun('한붓에', 15); if (first) c.fun('첫눈에 찾았다', 15); quick(c, 18, '매의 눈'); });
};

FLAIR.year = (host, x, c, G) => { // 첫 짐작이 가까울수록 점수. 그다음부터는 남은 폭을 반 넘게 줄이면 점수. 해에 따라 하늘빛이 바뀐다
  const f = host.closest('.field')?.querySelector('.scene3'), inp = $('input', host), tint = add(host.closest('.field') ?? G, 'hour9'); f?.after(tint); let lo = x.lo, hi = x.hi, n = c.draft.length; const sky = () => { const u = (Number(inp.value) - x.lo) / (x.hi - x.lo), d = Math.abs(u - 0.5) * 2; tint.style.background = u < 0.5 ? `rgb(255 190 120 / ${d * 0.34})` : `rgb(60 40 110 / ${d * 0.42})`; }; sky(); inp.addEventListener('input', sky); host.addEventListener('click', () => sky()); const hop = $('.sun3 b', host); if (hop) hop.classList.add('sun9');
  c.hear('try', (v) => { const d = Math.abs(v - x.key); if (!n++) c.fun(d <= 3 ? '귀신같은 짐작' : d <= 10 ? '눈썰미' : d <= 25 ? '얼추' : '멀다', d <= 3 ? 30 : d <= 10 ? 20 : d <= 25 ? 10 : 0); else { const was = hi - lo, now9 = v < x.key ? hi - v : v - lo; if (now9 <= was * 0.55) c.fun('반으로 좁혔다', 8); } if (v < x.key) lo = Math.max(lo, v); else hi = Math.min(hi, v); });
  c.hear('good', () => c.fun(n < 1 ? '한 번에 맞혔다' : '정오를 알린다', n < 1 ? 50 : 16));
};

FLAIR.tower = (host, x, c, G) => { // 다 쌓으면 줄에 매단 머리 장식을 꼭대기에 내려놓는다
  for (const [v, f] of [[1, 'work'], [86, 'man']]) add(G, 'mason9', P.pic(`ms${c.era}${f}`, 26, 40, P.someone(c.era, f, 13, 38)), `left:${v}%`); c.hear('good', () => c.fun('층층이 바르다', 14));
  c.end = async () => { const s = $('.spire', host), e = add(G, 'finial9', `<i></i>${P.finial()}`); s.style.opacity = 0; c.paint(); const w = G.clientWidth / 2, y = s.offsetTop; let t = 0, u = 0; const off = c.loop((dt) => { t += dt; u = Math.sin(t * 2.3) * Math.min(130, w * 0.7); e.style.transform = `translate(${w + u}px,${Math.max(0, y - 74)}px) rotate(${-u * 0.06}deg)`; }); c.say('줄을 놓아라!'); const r = add(G, 'tap8', '<b>가운데서 누르기</b>', `top:${y + 40}px`), hit = await c.tapOnce(G, c.calm ? 5 : 3.1); off(); r.remove(); if (c.dead) return; const d = hit ? Math.abs(u) : 200, X = hit ? w + u : w; await go(e, [{ transform: e.style.transform }, { transform: `translate(${X}px,${y - 34}px)` }], 260, { easing: 'ease-in' }); e.style.transform = `translate(${X}px,${y - 34}px)`; c.sfx('thud'); burst(G, [X, y + 6], ['#c9c6bb', '#8f8a7c'], 12, 50); if (hit) c.fun(d < 9 ? '한 치도 안 틀렸다' : d < 26 ? '반듯한 꼭대기' : '조금 비뚤다', d < 9 ? 46 : d < 26 ? 30 : 10, [X, y - 20]); if (d > 26 && hit) await go(e, [{ transform: e.style.transform }, { transform: `translate(${w}px,${y - 34}px)` }], 260); await c.wait(0.45); };
};

FLAIR.twenty = (host, x, c, G) => { // 도깨비가 수수께끼를 낸다. 맞히면 가위바위보를 한 판 청한다
  const h = $('.hints3', host), g = add(G, 'goblin9', `<span>${P.goblin(0)}</span><b>맞혀 봐라</b>`), say = $('b', g), face = (n, t) => { $('span', g).innerHTML = P.goblin(n); c.paint(); say.textContent = t; go($('span', g), [{ transform: 'none' }, { transform: 'translateY(-8px) rotate(-3deg)' }, { transform: 'none' }], 320); }; h.before(g); c.paint(); c.hear('open', (n) => face(0, ['', '', '하나 더?', '아직도?', '다 줬다'][n] ?? '흠')); c.hear('bad', () => face(1, '땡! 껄껄')); let n = 1; c.hear('open', (v) => { n = v; });
  c.hear('good', () => { c.fun(n < 2 ? '첫 힌트에 맞혔다' : '수수께끼 풀이', [0, 34, 24, 14, 8][n]); face(2, '이럴 수가'); });
  c.end = async () => { const d = add(G, 'rps9', '<b>가위바위보, 하나 내 봐라</b><i data-r="0">가위</i><i data-r="1">바위</i><i data-r="2">보</i>'), foe = Math.floor(Math.random() * 3); let mine = -1; d.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-r]'); if (b && mine < 0) { mine = Number(b.dataset.r); b.classList.add('on9'); c.sfx('tap'); } }); for (let i = 0; i < (c.calm ? 40 : 26) && mine < 0; i++) await c.wait(0.1); if (mine < 0 || c.dead) return; const r = (mine - foe + 3) % 3; face(r === 1 ? 2 : 1, ['가위', '바위', '보'][foe] + (r === 1 ? '! 졌다' : r ? '! 이겼다' : '! 비겼다')); c.sfx(r === 1 ? 'win2' : 'miss'); c.fun(r === 1 ? '도깨비를 이겼다' : r ? '도깨비가 이겼다' : '비겼다', r === 1 ? 26 : r ? 4 : 12, g); if (r === 1) burst(G, mid(g, G), GOLD, 16, 90); await c.wait(0.9); };
};
