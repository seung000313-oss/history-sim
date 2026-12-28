// 그림자를 물리친 뒤의 장면. 글자로 흩어지고 시대의 창이 열린다. 싸움은 raid.js가 맡는다
import { $, $$, el, esc, loop, anim, live, top, still, PACE } from './ui.js';
import { air, backdrop, flash, quake } from './stagefx.js';
import { foe } from './foes.js';
import { portrait, chibi } from './art.js';
import { paint } from './scene.js';
import { mid, burst } from './games1.js';
const wait = (sec) => new Promise((ok) => { let t = sec; const off = loop((dt) => { if ((t -= dt) <= 0) { off(); ok(); } }); }), GOLD = ['#ffd400', '#fff3c4', '#c9a24a'], INKY = ['#1b1430', '#4c3b72', '#8d77b4'];
export async function fall(root, { f, team, sfx, onEnd }) { // 마지막 한 방. 그림자가 글자가 되어 흩어진다
  const p = f.parts.at(-1), era = f.stage; top('<h1>격파</h1>'); root.innerHTML = `<section class="duel fall8"><div class="scene3">${backdrop(era, era === 4 || era === 5 ? 'town' : era === 3 ? 'river' : 'field', { night: true })}</div><div class="foe8">${foe(p.k)}</div><div class="pit"><div class="crew9">${team.map((m) => portrait(m, { cls: 'chibi', mood: 6 })).join('')}</div></div><p class="rec8">${f.parts.map((v) => `<b>${v.rec}</b>`).join('')}</p></section>`; paint(root);
  const G = $('.duel', root), F = $('.foe8', G), L = $$('.rec8 b', G); live(`${p.name} 격파. ${f.parts.map((v) => v.rec).join(', ')}`); await wait(0.5); for (const e of L) { if (!G.isConnected) return; e.classList.add('on8'); sfx('thud'); quake(G, 10, 320); await wait(0.75); } if (!G.isConnected) return; flash(G, { times: 1 }); sfx('win'); const [x, y] = mid(F, G); burst(G, [x, y], INKY, 22, 150); burst(G, [x, y], era === 5 ? ['#d9d3e6', '#8d77b4'] : GOLD, 18, 170);
  const W = '기록의빈칸이하나씩채워진다'; [...W].forEach((c, i) => { const d = el(`<span class="ch8">${c}</span>`); G.append(d); anim(d, [{ transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 1 }, { transform: `translate(${x + Math.cos(i * 0.5) * (60 + i % 4 * 34)}px,${y + Math.sin(i * 0.5) * 90 - 20}px)`, opacity: 1, offset: 0.55 }, { transform: `translate(${G.clientWidth / 2}px,${G.clientHeight - 70}px) scale(.3)`, opacity: 0 }], 1500).then(() => d.remove()); });
  await anim(F, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.1,.9)', opacity: 0.8, offset: 0.2 }, { transform: 'scale(.7,1.5) translateY(-30px)', opacity: 0 }], 1100); await wait(0.7); if (G.isConnected) onEnd();
}
export function gate(root, { B, stage, team, sfx, onEnd }) { // 시대의 창. 창살문이 열리고 그 너머로 다음 시대가 보인다
  const st = B.stages[stage - 1]; top('<h1>시대의 창</h1>');
  root.innerHTML = `<section class="gate8" data-era="${stage}"><div class="scene3 dim8">${backdrop(stage - 1, 'field', { night: true })}</div><div class="frame8"><div class="scene3">${backdrop(stage, 'town')}</div><i class="leaf9 l"></i><i class="leaf9 r"></i></div><div class="crew8">${team.map((m) => chibi(m)).join('')}</div><div class="card8"><p>${stage}번째 시대</p><h2>${esc(st.name)}</h2><button class="btn pri" data-k="next">창을 넘는다</button></div></section>`; paint(root);
  const G = $('.gate8', root); sfx('latch'); setTimeout(() => { if (!G.isConnected) return; G.classList.add('open8'); sfx('win'); if (!still()) { flash($('.frame8', G), { top: 0.7 }); if (stage !== 5) air(G, 'petal', { n: 18, sec: 5 }); } }, (still() ? 0 : 700) / PACE); live(`시대의 창이 열렸습니다. ${st.name}`); let gone = false;
  $('[data-k=next]', G).addEventListener('click', async () => { if (gone) return; gone = true; G.classList.add('thru8'); sfx('turn'); await wait(still() ? 0.05 : 0.75); if (G.isConnected) onEnd(); }); $('[data-k=next]', G).focus({ preventScroll: true });
}
export const face = (k) => foe(k, 'mini9');
