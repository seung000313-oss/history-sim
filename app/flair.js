// 놀이마다 하나씩 다른 솜씨 겨루기와 살아 있는 소품. 답과 상관없는 덤이라 급수와 체력을 바꾸지 않는다
// VIEW가 보내는 신호(c.sig)를 듣고, 얻은 점수는 c.fun으로 보탠다. 누르지 않아도 놀이는 끝까지 간다
import { $, $$ } from './ui.js';
import { burst, mid } from './games1.js';
import * as P from './props.js';
import { add, press, go, quick } from './flair3.js';
import { FLAIR } from './flair3.js';
export { FLAIR };
const GOLD = ['#ffd400', '#fff3c4', '#c9a24a'], SPRAY = ['#dff1fa', '#8cc3e0', '#fff'], LEAF = ['#7ea85f', '#a9c97a', '#5a7a44'];
function critter(G, c, { html, every = 4, first = 2, sec = 3.4, max = 9, at, hit, label, pts, spray = GOLD, off }) { // 때때로 나타나 정해진 길로 지나가는 것. at(u, n)은 놀이판 안의 자리와 방향
  let next = first, n = 0, u = 0, e = null, gone = false; const quit = () => { const d = e; e = null; next = every; off?.(d, gone); c.after(gone ? 0.5 : 0.05, () => d.remove()); };
  return c.loop((dt) => { if (!e) { next -= dt; if (next > 0 || n >= max) return; n++; u = 0; gone = false; e = add(G, 'crit9', typeof html === 'function' ? html(n) : html); c.paint(); press(e, () => { if (!e || gone) return; gone = true; c.fun(label, pts, e); c.sfx('high'); burst(G, mid(e, G), spray, 8, 40); hit?.(e); quit(); }); }
    u += dt / sec; if (u >= 1) return quit(); const [x, y, f = 1] = at(u, n, G.clientWidth, G.clientHeight); e.style.transform = `translate(${x}px,${y}px) scaleX(${f})`; });
}

FLAIR.climb = (host, x, c, G) => { // 층마다 횃불을 밝히며 오른다. 성벽에 박힌 엽전과 지나가는 까치가 덤이다
  const W = $('.world9', host), n = x.steps.length, L = (l) => `calc(44px + ${l}*var(--R))`, T = []; let fell = false;
  for (let i = 1; i <= n; i++) T.push([11, 86].map((v) => add(W, 'torch9', P.flame(0), `left:${v}%;bottom:${L(i)}`)));
  for (let i = 0; i < n; i++) for (const k of [0, 1]) { const e = add(W, 'coin8', P.coin(c.era), `left:${[[24, 70], [66, 30], [20, 78]][i % 3][k]}%;bottom:calc(44px + (${i} + ${[0.42, 0.55][k]})*var(--R))`); press(e, () => { if (e.classList.contains('got9')) return; e.classList.add('got9'); c.sfx('tick'); c.fun('엽전', 4, e); go(e, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-46px) rotateY(540deg)', opacity: 0 }], 420); }); }
  c.hear('floor', (at) => T.forEach((l, i) => l.forEach((e) => { const on = i < at; if (on && !e.classList.contains('on')) burst(G, mid(e, G), ['#ffb03a', '#ffe08a'], 6, 26); e.classList.toggle('on', on); }))); c.hear('bad', () => { fell = true; });
  c.hear('good', () => { if (c.left > 0.6) c.fun('단숨에', 9); else if (c.left > 0.35) c.fun('날렵하게', 5); }); c.hear('top', () => { if (!fell) c.fun('한 번도 안 떨어짐', 14); });
  critter(G, c, { html: P.magpie(), label: '까치', pts: 6, spray: ['#23252f', '#fff', '#3f6fae'], every: 3.6, max: 4, at: (u, i, w, h) => { const d = i % 2, a = d ? u : 1 - u; return [a * (w + 60) - 50, h * 0.56 + Math.sin(u * 9) * 16, d ? 1 : -1]; } });
};

FLAIR.crane = (host, x, c, G) => { // 줄이 흔들리는 것을 재서 한가운데에 내린다. 짐을 올리면 수레꾼이 받아 간다
  const tr = $('.rope', host); let was = 50, swing = 0; c.loop((dt) => { const u = Number(host.dataset.x), v = (u - was) / Math.max(dt, 0.001); was = u; swing += (-v * 0.13 - swing) * Math.min(1, dt * 5); tr.style.rotate = `${swing.toFixed(2)}deg`; });
  c.hear('drop', (d, ok) => { if (!ok) return; const k = 1 - d; c.fun(k > 0.8 ? '정중앙' : k > 0.5 ? '반듯하게' : '아슬아슬', k > 0.8 ? 30 : k > 0.5 ? 18 : 8, [G.clientWidth * was / 100, G.clientHeight * 0.45]); if (k > 0.8) c.sfx('win2'); quick(c, 12, '빠른 손'); });
  c.end = async () => { const b = $('.crate.ok', host), e = add(G, 'porter9', P.pic(`por${c.era}`, 40, 46, P.porter(c.era, 20, 44)), 'left:0;bottom:70px'); c.paint(); const w = G.clientWidth, [X] = mid(b, G); c.say('받아라!'); e.classList.add('tap9'); go(e, [{ transform: 'translateX(-60px)' }, { transform: `translateX(${w + 10}px)` }], 1700 * (c.calm ? 1.6 : 1), { easing: 'linear' });
    await c.tapOnce(G, c.calm ? 2.6 : 1.65); if (c.dead) return; const d = Math.abs(mid(e, G)[0] - X), p = d < 24 ? 22 : d < 60 ? 12 : 0; if (p) { c.fun(p > 20 ? '어깨에 착' : '겨우 받음', p, [X, G.clientHeight * 0.5]); c.sfx('win2'); } else c.sfx('thud'); burst(G, [X, G.clientHeight - 110], ['#e6d9b8', '#cdbb8e'], 10, 44); await c.wait(0.45); };
};

FLAIR.arrow = (host, x, c, G) => { // 홍심에 가까울수록 점수가 높고, 하늘을 지나는 방패연을 맞혀도 덤이다
  const line = $('.line2', host), k = add(G, 'kite8', P.kite()); let u = 0, up = true, wait = 1.5; for (const [v, f] of [[4, 1], [84, -1]]) add(G, 'guard9', P.pic(`gd${c.era}${f}`, 26, 46, P.guard(c.era, 12, 44, f > 0 ? '#c9503f' : '#2f5fae')), `left:${v}%`);
  const place = () => { const w = G.clientWidth, y = line.offsetTop + line.offsetHeight - 6 + Math.sin(u * 7) * 10; k.style.transform = `translate(${u * (w + 60) - 50}px,${y}px) rotate(${Math.cos(u * 7) * 9}deg)`; };
  c.loop((dt) => { if (!up) { if ((wait -= dt) <= 0) { up = true; u = 0; k.style.opacity = 1; } return; } u += dt / 6.5; if (u > 1) { up = false; wait = 1.4; k.style.opacity = 0; } place(); }); place();
  c.hear('fly', () => { const [a] = mid(k, G); if (up && Math.abs(a - G.clientWidth / 2) < 30) { c.fun('방패연', 16, k); c.sfx('high'); burst(G, mid(k, G), ['#c9503f', '#2f5fae', '#f6f0dc'], 12, 50); up = false; wait = 3; go(k, [{ transform: k.style.transform }, { transform: `${k.style.transform} translateY(180px) rotate(200deg)`, opacity: 0 }], 700); k.style.opacity = 0; } });
  c.hear('land', (d, ok) => { if (!ok) return; c.fun(d < 9 ? '홍심' : d < 22 ? '관중' : '변두리', d < 9 ? 36 : d < 22 ? 22 : 8); $$('.guard9', host).forEach((e, i) => go(e, [{ transform: 'none' }, { transform: 'translateY(-14px)' }, { transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], 560 + i * 90)); quick(c, 12, '재빠른 살'); });
};

FLAIR.gate = (host, x, c, G) => { // 서 있는 길을 누르면 뛴다. 통나무와 바위를 넘고 공중의 엽전을 줍는다
  const hero = $('.hero', host), pool = []; let jump = 0, gap = 1.2, n = 0; const up = () => { if (jump <= 0) { jump = 0.62; c.sfx('hop'); } };
  G.addEventListener('pointerdown', (e) => { if (!e.target.closest('.door3') && c.hop9) up(); }); c.key((e) => (e.key === 'ArrowUp' || e.key === ' ') && !e.target.closest?.('button') && (up(), true));
  const spawn = () => { const k = n++, lane = k % 3 === 2 ? (k * 2) % 3 : Number(host.dataset.at ?? 1), coin = k % 3 === 1, e = add(G, `road9${coin ? ' gold' : ''}`, coin ? P.coin(c.era) : P.hurdle(k), `left:${(lane + 0.5) / 3 * 100}%`); c.paint(); pool.push({ e, lane, coin, y: 0.36 }); };
  c.loop((dt) => { if (jump > 0) jump = Math.max(0, jump - dt); const a = jump > 0 ? Math.sin((1 - jump / 0.62) * Math.PI) : 0; hero.style.marginBottom = `${a * 62}px`; const v = c.fast ? 0.62 : 0.3; if (c.calm || (c.busy9 && !pool.length)) return; if (!c.busy9 && (gap -= dt * v / 0.3) <= 0) { gap = 1.7; spawn(); }
    const H = G.clientHeight, foot = H - 40; for (const o of [...pool]) { o.y += dt * v; const y = o.y * H; o.e.style.transform = `translate(-50%,${y}px) scale(${0.6 + o.y * 0.5})`; if (!o.hit && y > foot - 16 && y < foot + 14 && o.lane === Number(host.dataset.at ?? 1)) { if (o.coin ? a > 0.15 || a === 0 : false) { o.hit = true; c.fun('엽전', a > 0.15 ? 8 : 4, o.e); c.sfx('high'); o.e.style.opacity = 0; } else if (!o.coin && a < 0.25) { o.hit = true; c.sfx('thud'); burst(G, mid(hero, G), ['#e6d9b8', '#cdbb8e'], 8, 34); go(hero, [{ transform: 'none' }, { transform: 'rotate(16deg) translateY(6px)' }, { transform: 'none' }], 320); c.fun('덜컹'); } else if (!o.coin) { o.hit = true; c.fun('훌쩍', 8, hero); } } if (y > H + 30) { o.e.remove(); pool.splice(pool.indexOf(o), 1); } } });
  c.hear('good', () => c.fast && c.fun('문 통과', 6));
};

FLAIR.catch = (host, x, c, G) => { // 기와 사이로 떨어지는 엽전도 받는다. 맞는 기와를 이어 받으면 점수가 커진다
  const hero = $('.hero', host); let run = 0, n = 0, next = 1.2, e = null, y = 0, lane = 0; c.hear('good', () => { run++; if (run > 1) c.fun(`${run}장 연속`, Math.min(14, 4 + run * 2)); else c.fun('받았다', 5); }); c.hear('bad', () => { run = 0; });
  c.loop((dt) => { const H = G.clientHeight; if (!e) { if ((next -= dt) > 0 || n > 7) return; lane = (n * 2 + 1) % 3; n++; y = -20; e = add(G, 'fall9', n % 4 ? P.coin(c.era) : P.find(3), `left:${(lane + 0.5) / 3 * 100}%`); c.paint(); }
    y += dt * H * (c.calm ? 0.22 : 0.34); e.style.transform = `translate(-50%,${y}px) rotateY(${y * 2}deg)`; const h = hero.getBoundingClientRect(), g = G.getBoundingClientRect(), rim = h.top - g.top - 8, X = h.left + h.width / 2 - g.left, near = Math.abs(X - (lane + 0.5) / 3 * G.clientWidth) < 46, d = e, quit = () => { e = null; next = 1.6; d.remove(); };
    if (y > rim && y < rim + 40 && near) { c.fun(n % 4 ? '엽전' : '옥고리', n % 4 ? 5 : 12, [X, rim]); c.sfx('high'); burst(G, [X, rim], GOLD, 6, 30); quit(); } else if (y > H - 74) quit(); });
};

FLAIR.belt = (host, x, c, D) => { // 짐을 노리는 갈매기를 쫓고, 망설이지 않으면 척척 싣는다. 다 맞히면 배가 떠난다
  const G = $('.dock', host); let row = 0; c.hear('good', () => { row = c.left > 0.55 ? row + 1 : 0; if (row) c.fun(row > 2 ? '척척척' : '척척', Math.min(9, 3 + row * 2)); }); c.hear('bad', () => { row = 0; }); add(G, 'crew9', P.pic(`crew${c.era}`, 74, 46, P.porter(c.era, 14, 44) + P.someone(c.era, 'work', 40, 44) + P.someone(c.era, 'man', 62, 44)));
  critter(G, c, { html: P.gull(), label: '훠이', pts: 6, spray: ['#fff', '#c3cbd4'], first: 3, every: 3.4, sec: 4, max: 5, at: (u, i, w, h) => [w * (1.05 - u * 1.2), h * 0.1 + Math.sin(u * 6 + i) * 22, -1] });
  c.end = async (g) => { const s = $('.ship', host); s.style.animation = 'none'; c.sfx('whistle'); c.fun(g >= 1 ? '만선' : '출항', g >= 1 ? 16 : 8, s); $$('.crew9', host).forEach((e) => go(e, [{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], 300, { iterations: 3 })); burst(G, [mid(s, G)[0], G.clientHeight - 20], SPRAY, 14, 70); await go(s, [{ transform: 'none' }, { transform: 'translateX(12px) rotate(2deg)', offset: 0.25 }, { transform: 'translateX(-260px) rotate(-2deg)' }], 1100, { easing: 'ease-in' }); s.style.opacity = 0; };
};

FLAIR.fire = (host, x, c, G) => { // 지붕으로 옮겨붙는 작은 불꽃을 비벼 끈다. 두면 조금씩 커진다
  let run = 0, out = 0; const F = [], spots = [6, 22, 74, 90], crew = [[2, 'work'], [86, 'man']]; for (const [v, w] of crew) add(G, 'crew9 f', P.pic(`fw${c.era}${w}`, 26, 40, P.someone(c.era, w, 13, 38)), `left:${v}%`);
  c.hear('good', () => { run++; c.fun(run > 1 ? `${run}번 연속` : '치익', Math.min(12, 4 + run * 2)); }); c.hear('bad', () => { run = 0; });
  let next = 1.6, n = 0; c.loop((dt) => { for (const f of F) { f.s = Math.min(1.5, f.s + dt * 0.12); f.e.style.scale = f.s.toFixed(2); } if ((next -= dt) > 0 || F.length > 2 || n > 7) return; next = 2.1; const v = spots[n++ % 4], e = add(G, 'blaze9', P.flame(n % 2), `left:${v}%`), f = { e, s: 0.6 }; F.push(f); c.paint(); press(e, () => { if (!F.includes(f)) return; F.splice(F.indexOf(f), 1); c.fun(++out % 4 ? '껐다' : '물동이 수고', 5, e); c.sfx('tick'); burst(G, mid(e, G), SPRAY, 9, 34); go(e, [{ opacity: 1 }, { opacity: 0, transform: 'scaleY(.2)' }], 240).then(() => e.remove()); }); });
};

FLAIR.patrol = (host, x, c, G) => { // 마당에 떨어진 엽전을 줍고, 호랑이 코앞을 스쳐 지나면 담력 점수를 얻는다
  const yard = $('.yard', host), busy = new Set([...x.items.map((o) => o.x + o.y * 8), 56]), free = Array.from({ length: 64 }, (_, i) => (i * 29 + 11) % 64).filter((i) => !busy.has(i)).slice(0, 6); let cool = 0;
  const C = new Map(free.map((i) => [i, add(yard, 'coin7', P.coin(c.era), `left:${(i % 8) * 12.5}%;top:${Math.floor(i / 8) * 12.5}%`)]));
  c.hear('step', (a, b) => { const e = C.get(a + b * 8); if (!e) return; C.delete(a + b * 8); c.fun('엽전', 6, mid(e, G)); c.sfx('high'); go(e, [{ transform: 'none' }, { transform: 'translateY(-26px)', opacity: 0 }], 300).then(() => e.remove()); });
  c.loop((dt) => { cool -= dt; if (cool > 0) return; const m = $('.me', host).getBoundingClientRect(), w = m.width; for (const t of $$('.cart', host)) { const r = t.getBoundingClientRect(), dx = Math.abs(r.left - m.left) / w, dy = Math.abs(r.top - m.top) / w; if (dy > 0.6 && dy < 1.3 && dx < 0.8) { cool = 3; c.fun('간 큰 순라', 9, mid($('.me', host), G)); c.sfx('low'); } } });
  c.hear('caught', () => { cool = 1.5; }); c.hear('good', () => quick(c, 20, '일찍 마침'));
};

FLAIR.stone = (host, x, c, G) => { // 빈 물을 누르면 물수제비가 튄다. 뛰어오른 물고기를 맞히면 큰 점수
  let sk = 0, cool = 0, fish = null, next = 2.4, u = 0, n = 0; for (const [a, b, k] of [[8, 47, 1], [90, 34, 0.8], [52, 84, 0.9], [50, 2, 0.7]]) add(G, 'pad9', P.petalOf(), `left:${a}%;top:${b}%;scale:${k}`);
  G.addEventListener('pointerdown', (e) => { if (e.target.closest('.rock') || cool > 0) return; const g = G.getBoundingClientRect(), X = e.clientX - g.left, Y = e.clientY - g.top + G.scrollTop; if (Y > G.clientHeight - 78) return; cool = 0.5; const d = X < g.width / 2 ? 1 : -1; for (let i = 0; i < 4; i++) c.after(0.09 * i, () => { const r = add(G, 'rip9', '', `left:${X + d * i * 26}px;top:${Y - i * 9}px;--s:${1 - i * 0.18}`); c.sfx('tick'); c.after(0.6, () => r.remove()); });
    if (fish && Math.hypot(mid(fish, G)[0] - X, mid(fish, G)[1] - Y) < 56) { c.fun('물고기', 12, fish); c.sfx('win2'); burst(G, mid(fish, G), SPRAY, 14, 60); fish.remove(); fish = null; next = 2; } else if (sk++ < 5) c.fun('물수제비', 3, [X, Y - 16]); });
  c.loop((dt) => { cool -= dt; if (!fish) { if ((next -= dt) > 0 || n > 6) return; n++; u = 0; fish = add(G, 'fish8', P.fish()); c.paint(); } u += dt / (c.calm ? 2.4 : 1.5); if (u >= 1) { fish.remove(); fish = null; next = 2.2; return; } const s = [[0.5, 0.52], [0.18, 0.62], [0.8, 0.42], [0.5, 0.24]][n % 4], d = n % 2 ? 1 : -1; fish.style.transform = `translate(${s[0] * G.clientWidth + d * (u - 0.5) * 90 - 20}px,${s[1] * G.clientHeight - Math.sin(u * Math.PI) * 52}px) scaleX(${-d}) rotate(${(u - 0.5) * 90}deg)`; });
  c.hear('good', () => c.fun('첨벙 없이', 6)); c.hear('end', () => quick(c, 14, '한달음에'));
};

FLAIR.guest = (host, x, c, G) => { // 잔칫상 떡을 훔치는 쥐를 잡는다. 손님을 일찍 가려내면 눈썰미 점수
  G.prepend(add(G, 'screen9', P.screen(6))); const f = add(G, 'feast9', P.feast(c.era)), row = $('.party', host); row.after(f); let caught = 0;
  critter(G, c, { html: P.mouse(), label: '떡도둑', pts: 11, spray: ['#fff', '#e8a8b8', '#a8c88a'], first: 2.2, every: 2.8, sec: 2.8, max: 5, hit: () => { caught++; }, at: (u, i, w) => { const d = i % 2, a = d ? u : 1 - u; return [a * (w + 50) - 40, f.offsetTop + f.offsetHeight * 0.18 - Math.abs(Math.sin(u * 22)) * 6 - 14, d ? 1 : -1]; } });
  c.hear('good', () => { quick(c, 34, '눈썰미'); if (caught > 1) c.fun('잔칫상 지킴이', 8); });
};

FLAIR.wire = (host, x, c, G) => { // 줄을 끌며 지나간 구슬이 꿰인다. 다 이으면 노리개가 된다
  const B = [[50, 7], [46, 21], [55, 36], [45, 51], [53, 66]].map(([a, b], i) => add(G, 'bead9', '', `left:${a}%;top:${b}%;--b:${['#3f9a7a', '#e8963a', '#c9503f', '#4a7ac0', '#d9a441'][i]}`)); let n = 0, down = false;
  G.addEventListener('pointerdown', (e) => { down = !!e.target.closest('.l'); }); for (const v of ['pointerup', 'pointercancel']) G.addEventListener(v, () => { down = false; });
  G.addEventListener('pointermove', (e) => { if (!down) return; const g = G.getBoundingClientRect(); for (const b of B) { if (b.classList.contains('got9')) continue; const [a, d] = mid(b, G); if (Math.hypot(a - e.clientX + g.left, d - e.clientY + g.top) < 24) { b.classList.add('got9'); c.fun(++n === 5 ? '다섯 구슬' : '구슬', n === 5 ? 12 : 7, b); c.sfx('tick'); } } });
  c.end = async (g) => { const k = add(G, 'nori9', P.norigae(n)); c.paint(); c.sfx('win2'); c.fun(n ? `구슬 ${n}개 노리개` : '노리개', g >= 1 ? 14 : 6, [G.clientWidth / 2, 60]); await go(k, [{ transform: 'translate(-50%,-160px)' }, { transform: 'translate(-50%,0) rotate(8deg)', offset: 0.45 }, { transform: 'translate(-50%,0) rotate(-6deg)', offset: 0.7 }, { transform: 'translate(-50%,0)' }], 950); }; c.hear('good', () => quick(c, 14, '손이 빠르다'));
};

FLAIR.letters = (host, x, c, G) => { // 활자를 이어 끼우면 손놀림 점수. 끝나면 먹을 눌러 찍는다. 오래 누를수록 진해지고 넘치면 번진다
  let last = 0, t = 0, run = 0; c.loop((dt) => { t += dt; }); c.hear('set', () => { run = t - last < 1.6 && last ? run + 1 : 0; last = t; if (run) c.fun(run > 2 ? '술술' : '착착', Math.min(9, 4 + run * 2)); });
  c.end = async () => { const b = add(G, 'ink9', `${P.stamp()}<b>꾹 눌러 찍기</b><i><u></u></i>`); c.paint(); c.say('먹을 먹여라!'); let v = 0, on = false, out = false; const u = $('u', b); b.addEventListener('pointerdown', (e) => { e.preventDefault(); on = true; c.sfx('pull'); }); const off = c.loop((dt) => { if (on) { v = Math.min(1.25, v + dt * 0.95); u.style.width = Math.min(100, v * 80) + '%'; u.classList.toggle('hot', v > 0.72 && v < 1.02); } }); const up = () => { if (on) out = true; }; addEventListener('pointerup', up);
    for (let i = 0; i < (c.calm ? 40 : 24) && !out; i++) await c.wait(0.1); off(); removeEventListener('pointerup', up); if (c.dead) return; const p = v > 0.72 && v < 1.02 ? 34 : v > 0.4 ? 16 : v ? 6 : 0; if (p) c.fun(p > 30 ? '또렷한 인쇄' : v >= 1.02 ? '먹이 번졌다' : '흐린 인쇄', p, b); c.sfx('press'); await go(b.firstElementChild, [{ transform: 'none' }, { transform: 'translateY(16px) scaleY(.9)' }, { transform: 'none' }], 320); await c.wait(0.25); };
};

FLAIR.radio = (host, x, c, G) => { // 말이 달리는 길에 통나무가 온다. 화면을 누르면 뛰어넘는다
  const rd = $('.rider', host), lane = add(G, 'lane9', `<i style="background-image:${P.roadside(c.era).replace(/"/g, "'")}"></i>`); rd.append(lane); const L = []; let jump = 0, next = 1.6, n = 0, row = 0, run = 0; const up = () => { if (jump <= 0) { jump = 0.72; c.sfx('hop'); } }, box = $('.chibi-box', host);
  G.addEventListener('pointerdown', (e) => { if (!e.target.closest('input,button')) up(); }); c.key((e) => e.key === ' ' && (up(), true));
  c.loop((dt) => { run += dt * 170; lane.firstElementChild.style.backgroundPositionX = `${-run % 240}px`; if (jump > 0) jump = Math.max(0, jump - dt); const a = jump > 0 ? Math.sin((1 - jump / 0.72) * Math.PI) : 0; rd.style.setProperty('--hop', `${-a * 52}px`); if (!c.calm && (next -= dt) <= 0 && n < 14) { next = 2.1 + (n * 7 % 5) * 0.16; const e = document.createElement('span'); e.className = 'log9'; e.innerHTML = P.hurdle(n++); lane.append(e); c.paint(); L.push({ e, x: 1.25 }); }
    const w = lane.clientWidth; for (const o of [...L]) { o.x -= dt * 170 / w; o.e.style.transform = `translateX(${o.x * w}px)`; if (!o.hit && o.x < 0.56 && o.x > 0.3) { if (a < 0.3 && o.x < 0.5) { o.hit = true; row = 0; c.sfx('thud'); go(box, [{ transform: 'none' }, { transform: 'rotate(-14deg)' }, { transform: 'none' }], 320); c.fun('덜커덩', 0, box); } else if (o.x < 0.34) { o.hit = true; row++; c.fun(row > 2 ? `${row}번 이어 넘기` : '훌쩍', Math.min(11, 6 + row), box); } } if (o.x < -0.3) { o.e.remove(); L.splice(L.indexOf(o), 1); } } });
  c.hear('good', () => quick(c, 24, '파발 도착'));
};

FLAIR.flash = (host, x, c, G) => { // 어둠 속 반딧불이를 비추면 등불이 밝아진다
  const b = $('.board', host), d = $('.dark', host), F = [[82, 30], [24, 62], [70, 84], [40, 16]].map(([a, e], i) => ({ e: add(b, 'glow9'), a, b: e, p: i * 2, off: false })); let t = 0, n = 0, px = -99, py = -99; const see = (e) => { const r = b.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }; for (const v of ['pointermove', 'pointerdown']) b.addEventListener(v, see);
  c.loop((dt) => { t += dt; for (const f of F) { if (f.off) continue; const X = (f.a + Math.sin(t * 0.7 + f.p) * 11) / 100 * b.clientWidth, Y = (f.b + Math.cos(t * 0.9 + f.p) * 8) / 100 * b.clientHeight; f.e.style.transform = `translate(${X}px,${Y}px)`; if (Math.hypot(X - px, Y - py) < 26) { f.off = true; f.e.remove(); d.style.setProperty('--w', ++n * 16 + 'px'); c.fun(n === 4 ? '대낮 같다' : '반딧불이', n === 4 ? 14 : 9, [b.offsetLeft + X, b.offsetTop + Y]); c.sfx('high'); } } }); c.hear('good', () => quick(c, 20, '밝은 눈'));
};

FLAIR.recall = (host, x, c, G) => { // 일찍 덮을수록 배짱 점수가 크다. 맞혀야 받는다
  let bet = 0; const m = add(G, 'nerve9', '<b></b><i><u></u></i>'), u = $('u', m), b = $('b', m); c.loop(() => { if (bet) return; const v = Math.round(36 * c.left); b.textContent = `배짱 ${v}`; u.style.width = c.left * 100 + '%'; }); c.hear('hide', () => { bet = Math.max(1, Math.round(36 * c.left)); b.textContent = `배짱 ${bet} 걸었다`; m.classList.add('set9'); c.sfx('high'); go(m, [{ transform: 'scale(1.25)' }, { transform: 'none' }], 260); });
  c.hear('good', () => { c.fun('배짱', bet, m); quick(c, 24, '번뜩'); }); c.hear('bad', () => { b.textContent = '배짱을 잃었다'; });
};

FLAIR.gauge = (host, x, c, G) => { // 항아리에 뜬 거북이 잣대를 떠받친다. 맞히면 종과 북과 징이 차례로 울리고, 박자를 맞추면 점수를 얻는다
  const pail = $('.pail3', host); if (pail) { pail.insertAdjacentHTML('beforeend', `<span class="turtle9">${P.turtle()}</span>`); c.paint(); } c.hear('good', () => quick(c, 18, '제때'));
  c.end = async () => { const box = add(G, 'bell9', ['종', '북', '징'].map((t, i) => `<span>${P.chime(i)}<b>${t}</b></span>`).join('')), S = $$('span', box).filter((e) => e.parentNode === box); c.paint(); c.say('종 치는 인형이다!'); await c.wait(0.45); let n = 0, now9 = -1, t = 0; const hit = (e) => { e.preventDefault(); if (now9 < 0 || S[now9].classList.contains('hit9')) return; S[now9].classList.add('hit9'); const k = Math.abs(t - 0.32) < 0.17; n += k ? 1 : 0; c.fun(k ? '딱' : '엇박', k ? 13 : 4, S[now9]); }; box.addEventListener('pointerdown', hit); const off = c.loop((dt) => { t += dt; });
    for (let i = 0; i < 3 && !c.dead; i++) { now9 = i; t = 0; S[i].classList.add('on9'); await c.wait(0.32); c.sfx(['bell', 'thud', 'high'][i]); await c.wait(0.34); } off(); if (n === 3) c.fun('세 소리 박자', 6, box); await c.wait(0.3); };
};

FLAIR.safe = (host, x, c, G) => { // 자물쇠가 열리면 보물이 쏟아진다. 떨어지기 전에 누른 만큼 점수가 된다
  c.hear('good', () => quick(c, 0)); let first = true; c.hear('miss', () => { first = false; }); c.end = async () => { if (first) c.fun('단번에 열었다', 20); c.say('쏟아진다!'); const box = add(G, 'pour9'), H = G.clientHeight, W = G.clientWidth, l = []; let n = 0;
    for (let i = 0; i < 12; i++) { const e = add(box, 'loot9', [P.coin(c.era), P.find(3), P.coin(c.era), P.scroll()][i % 4], ''); l.push({ e, x: ((i * 0.382) % 0.84 + 0.04) * W, y: -40 - (i % 6) * 46 - i * 8, v: 150 + (i * 37) % 90 }); press(e, () => { if (e.classList.contains('got9')) return; e.classList.add('got9'); n++; c.sfx('tick'); c.fun(n > 5 ? `${n}개째` : '얻었다', 4, e); }); } c.paint(); const off = c.loop((dt) => { for (const o of l) { o.y += o.v * dt * (c.calm ? 0.6 : 1); o.e.style.transform = `translate(${o.x}px,${Math.min(H, o.y)}px)`; } }); await c.wait(c.calm ? 4 : 2.7); off(); };
};

FLAIR.pipe = (host, x, c, G) => { // 물이 지나가는 칸에 연꽃이 있으면 핀다. 돌아가더라도 연꽃을 지나게 이으면 점수가 크다
  const P9 = $$('.pc', host), n = x.cells.length, l = [...new Set([Math.floor(n * 0.36), Math.floor(n * 0.58) + 1, Math.floor(n * 0.8)])]; l.forEach((i) => add(P9[i], 'lily9', P.bud() + P.petalOf())); const see = () => l.filter((i) => P9[i].classList.contains('wet')).length; let was = 0; host.addEventListener('click', () => { const k = see(); if (k > was) c.sfx('high'); was = k; l.forEach((i) => $('.lily9', P9[i]).classList.toggle('on9', P9[i].classList.contains('wet'))); });
  c.hear('good', () => { const k = see(); l.forEach((i) => P9[i].classList.contains('wet') && c.fun('연꽃이 피었다', 14, P9[i])); c.fun(k === 3 ? '연못 완성' : '콸콸', k === 3 ? 18 : 12); });
  c.end = async () => { const b = add(G, 'boat9', P.paperboat()); c.paint(); const [X, Y] = mid($('.valve span', host), G), [A, B] = mid($('.ends .on', host) ?? $('.ends', host), G); await go(b, [{ transform: `translate(${X}px,${Y}px)` }, { transform: `translate(${(X + A) / 2 + 20}px,${(Y + B) / 2}px) rotate(12deg)`, offset: 0.5 }, { transform: `translate(${A}px,${B}px)` }], 900, { easing: 'linear' }); };
};

FLAIR.cipher = (host, x, c, G) => { // 산마루 봉수대 다섯. 남은 기회만큼 불이 켜져 있다
  const row = add(G, 'fires9', Array.from({ length: x.tries }, (_, i) => `<span class="on9">${P.beacon()}</span>`).join('')), S = $$('span', row).filter((e) => e.parentNode === row); G.prepend(row); c.paint(); let used = c.draft.length; const draw = () => S.forEach((e, i) => e.classList.toggle('on9', i < x.tries - used)); draw(); c.hear('try', (k) => { used++; draw(); c.sfx('low'); if (k) c.fun(`${k}글자 잡음`, Math.min(12, k * 4)); });
  c.hear('good', () => c.fun(used ? '봉화가 닿았다' : '한눈에 풀었다', Math.max(12, 48 - used * 9))); c.end = async () => { for (const e of S) { e.classList.add('on9'); c.sfx('tick'); go(e, [{ transform: 'translateY(-10px)' }, { transform: 'none' }], 240); await c.wait(0.13); } };
};

FLAIR.cross = (host, x, c, G) => { // 이미 채운 글자와 맞물리면 점수. 다 맞히면 목판을 문질러 찍어 낸다
  c.hear('fit', (n) => c.fun('맞물렸다', Math.min(16, 8 * n))); c.end = async () => { const g = $('.cg', host), W = 8, H = 5, o = add(G, 'rub9', `<b>문질러 찍기</b>${'<i></i>'.repeat(W * H)}`, `left:${g.offsetLeft}px;top:${g.offsetTop}px;width:${g.offsetWidth}px;height:${g.offsetHeight}px`), I = $$('i', o); let n = 0; const rub = (e) => { e.preventDefault(); const r = o.getBoundingClientRect(), a = (e.clientX - r.left) / r.width * W, b = (e.clientY - r.top) / r.height * H; I.forEach((k, i) => { if (!k.className && Math.abs(i % W + 0.5 - a) < 1.1 && Math.abs(Math.floor(i / W) + 0.5 - b) < 1.1) { k.className = 'in9'; if (++n % 5 === 0) c.sfx('tick'); } }); }; for (const v of ['pointermove', 'pointerdown']) o.addEventListener(v, rub); c.say('목판을 찍자!');
    for (let i = 0; i < (c.calm ? 34 : 21) && n < W * H && !(i > 11 && !n); i++) await c.wait(0.1); const p = Math.round(36 * n / (W * H)); if (p) c.fun(p > 33 ? '빈틈없는 탁본' : '탁본', p, o); await c.wait(0.4); };
};
