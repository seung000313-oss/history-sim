// 놀이 한 판의 틀. 문제, 체력, 귀띔, 제한 시간, 판정을 맡고 놀이 화면은 VIEW가 그린다
import { $, $$, esc, icon, el, loop, live, top, PACE, anim, still } from './ui.js';
import { VIEW, setLand } from './games3.js';
import { hintOf, cutOf, twinOf, others } from '../core/games.js';
import { portrait, chibi, eraNow } from './art.js';
import { model } from './book.js';
import { paint } from './scene.js';
import { PLACE, NIGHT } from './backs.js';
import { FLAIR } from './flair.js';
import { mastery, skillQuality } from '../core/housing.js';
import { grade } from '../core/games.js';
import { air, AIR, backdrop, flash, hitstop, quake } from './stagefx.js';
import { burst, mid } from './games1.js';
import { ready, fields, has } from '../core/run.js';
import { sfx, setStreak } from './audio.js';
export { setLand };

export const GAME = {
  climb: ['성벽 오르기', '맞는 돌을 눌러 한 층씩 오릅니다. 틀린 돌을 밟으면 1층이나 태초마을로 떨어집니다.'], crane: ['거중기', '거중기 고리가 좌우로 움직입니다. 답 위에 왔을 때 내리기를 누릅니다.'], arrow: ['활쏘기', '과녁이 지나갑니다. 답이 적힌 과녁이 화살 앞에 왔을 때 쏩니다. 빗나가면 다시 쏩니다.'], gate: ['성문 달리기', '길을 누르거나 좌우로 끌어 맞는 문 앞으로 옮깁니다. 문을 누르면 바로 달려갑니다. 문 세 줄을 지나면 끝납니다.'], catch: ['기와 받기', '줄을 눌러 옮겨 다니며 맞는 기와만 받습니다. 틀린 기와는 피합니다.'],
  belt: ['조운선 짐 싣기', '맞는 짐은 왼쪽 싣기, 아닌 짐은 오른쪽 내리기를 누릅니다. 짐을 끌어도 됩니다.'], fire: ['불씨 끄기', '떠오르는 불씨 가운데 남의 이야기만 눌러 끕니다. 맞는 이야기는 그냥 둡니다.'], patrol: ['순라 돌기', '바닥의 번호와 목록을 견주어 맞는 문서만 줍습니다. 호랑이를 만나면 처음 자리로 돌아갑니다.'], stone: ['징검다리', '이른 일이 적힌 돌부터 차례로 밟습니다. 틀리면 물에 빠졌다가 돌아옵니다.'], guest: ['낯선 손님', '이름표가 혼자 다른 시대인 손님을 고릅니다.'],
  wire: ['매듭 잇기', '왼쪽 이름을 끌어 맞는 설명에 놓습니다. 이름과 설명을 차례로 눌러도 됩니다.'], letters: ['활자 끼우기', '설명을 읽고 활자를 이름 순서대로 누릅니다. 끼운 활자를 누르면 빠집니다.'], radio: ['파발 첫소리', '첫소리와 설명을 보고 이름을 씁니다.'], flash: ['등불 비추기', '어두운 서고를 손가락으로 비춥니다. 남의 이야기가 적힌 쪽지 하나를 고릅니다.'], recall: ['사라진 명패', '명패 네 개를 외웁니다. 하나가 사라지면 그 주인의 설명을 고릅니다.'],
  gauge: ['물시계 맞추기', '사건이 일어난 해의 눈금을 누르고 고정합니다.'], safe: ['서고 자물쇠', '설명마다 다이얼을 돌려 이름을 맞춥니다. 틀리면 맞은 개수를 알려 주고 세 번까지 엽니다.'], pipe: ['물길 잇기', '관을 눌러 돌려서 답 번호까지 물길을 하나만 잇습니다.'], cipher: ['암호 풀기', '이름을 쓰면 글자마다 단서가 나옵니다. 파랑은 맞음, 노랑은 소리 일부, 점선은 다른 자리입니다.'], cross: ['십자말', '설명을 읽고 이름을 넣습니다. 겹치는 글자는 함께 채워집니다.'],
  slot: ['연표 끼우기', '두루마리 연표에서 사건이 들어갈 빈칸을 고릅니다.'], map: ['고을 찾아가기', '고을을 고르면 경로에 놓인 엽전을 줍습니다. 엽전을 직접 눌러도 됩니다. 맞는 고을에서 확인하세요. 정답과 함께 기예 포인트를 받습니다.'], dig: ['유물 발굴', '흙을 문질러 걷어 내고 유물의 이름을 고릅니다.'], flip: ['짝 뒤집기', '카드를 외운 뒤 이름 하나와 설명 하나를 짝지어 뒤집습니다. 네 번 틀리면 끝납니다.'], scale: ['저울 달기', '설명마다 왼쪽이나 오른쪽을 눌러 주인의 접시에 올립니다.'],
  pot: ['항아리 맞추기', '맞는 조각 세 개를 골라 붙입니다. 틀리면 한 번 더 붙일 수 있습니다.'], search: ['글자판 찾기', '설명의 이름을 글자판에서 찾아 긋습니다. 가로, 세로, 대각선에 있습니다. 다른 이름도 섞여 있습니다.'], year: ['해시계 돌리기', '연도를 맞춥니다. 틀리면 앞인지 뒤인지 알려 주고 다섯 번까지 할 수 있습니다.'], tower: ['탑 쌓기', '층을 위아래로 옮겨 이른 일이 맨 아래에 오게 쌓습니다.'], twenty: ['힌트 펼치기', '힌트를 하나씩 펼치며 이름을 맞힙니다. 적게 펼칠수록 점수가 높습니다.'],
};
const SKILL = 60; // 놀이 중 솜씨 보너스의 상한
const tint = (cast, m) => `--z:${cast[m].tint}`;
let now = null;
export const stop = () => { now?.kill(); now = null; };
export function hud(s, B) {
  const k = s.node?.kind; if (k === 'train') return '<h1>놀이 연습</h1>'; if (k === 'drill') return `<h1>구역 연습 ${Math.min(5, s.log.length + (s.phase === 'judged' ? 0 : 1))} / 5</h1>`;
  return `<span class="hp" role="img" aria-label="체력 ${s.hp}">${Array.from({ length: s.max }, (_, i) => icon('heart', i < s.hp ? 'on' : '')).join('')}</span><span class="combo"${s.combo > 1 ? '' : ' hidden'}>${s.combo} 연속</span>`;
}
export function cutin(root, { who, text, cast, sec = 1 }) { // 기술과 협동을 쓸 때 동료가 화면을 가로지른다
  const d = el(`<div class="cutin${who.length > 1 ? ' duo9' : ''}${who.length > 2 ? ' quad8' : ''}" aria-hidden="true"><div style="${tint(cast, who[0])}">${who.map((m) => portrait(m, { mood: who.length > 1 ? 5 : 3, face: who.length > 2 })).join('')}<p>${esc(text)}</p></div></div>`); root.append(d); if (who.length > 1) { flash(d); quake(d.firstElementChild, 8, 360); } sfx(who.length > 1 ? 'win2' : 'high'); live(text);
  return new Promise((ok) => { let t = sec, off = loop((dt) => { t -= dt; if (t <= 0 || !d.isConnected) go(); }); const go = () => { off(); d.remove(); ok(); }; d.addEventListener('click', go); });
}
const kit = (s, B, bank, cast) => (s.team ? `<div class="kit">${s.team.map((m) => `<button data-skill="${m}" class="${fields(bank, B, s).includes(m) ? 'mine' : ''}" style="${tint(cast, m)}"${ready(bank, B, s, m) ? '' : ' disabled'} aria-label="${cast[m].name} ${cast[m].act.join(': ')}">${portrait(m, { face: true })}<span>${cast[m].act[0]}</span></button>`).join('')}${s.team.length > 1 ? `<button class="co" data-co style="--g:${s.gauge / B.gauge * 100}%"${s.gauge >= B.gauge ? '' : ' disabled'}>협동 ${s.gauge}/${B.gauge}</button>` : ''}</div>` : '');
export const road = (cast, who, era, n) => { const p = cast[who], e = (era || 6) - 1, l = [p.era[e][0], p.road[e][0], p.road[e][1]]; return n < 0 ? p.road[e][2] : l[n % 3]; }; // 갈림길의 말. 그 시대의 말만 쓰고, n이 음수면 쉬어 가자는 말이다
export const word = (cast, who, era, kind, n) => { const p = cast[who], l = [p.era[(era || 6) - 1][kind], ...p[['hi', 'good', 'bad'][kind]]]; return l[Math.abs(n) % l.length]; }; // 시작, 맞음, 틀림. 그 시대의 말투와 평소 말투를 번갈아 쓴다
export function start(root, { x, s, B, bank, cast, calm = false, onDone, onHint, onSkill, draft = [], onDraft = () => {}, by = [] }) {
  stop(); const born = performance.now(), ears = {}, offs = [], subs = [], keys = [], q = bank.byId.get(x.id), lead = s.team?.[0] ?? s.mate, P = (m) => portrait(lead, { mood: m, name: cast[lead].name, face: true }), [z, i] = q.z.split('-').map(Number), era = x.era ?? (eraNow() || z);
  const from = (k) => { const m = by.find(([, f]) => f === k)?.[0]; return m ? `${cast[m].name}의 ${cast[m].role}. ` : ''; }, says = (v) => [v.hinted || v.fx?.veil ? from('veil') + hintOf(bank, x) : '', v.fx?.cut ? from('cut') + cutOf(bank, x) : '', v.fx?.twin ? twinOf(bank, x) : '', [(v.fx?.guard || v.node?.lock) && '체력 지키는 중', v.fx?.retry && '재도전 준비', v.fx?.redo && '놓치면 다른 항목으로', v.fx?.drop && '놓치면 평균에서 뺌', v.fx?.snack && '통과하면 체력 +2', v.fx?.next && '다음 판 단서 준비'].filter(Boolean).join(', ')].filter(Boolean).join('\n'), tipOff = (v) => !v.hints || v.hinted || v.fx?.veil;
  top(hud(s, B)); root.innerHTML = `<section class="play mini" data-game="${x.game}"><div class="ask"><div class="mug" style="${tint(cast, lead)}">${P('calm')}</div><div class="paper"><p class="gname">${icon(x.game)}${GAME[x.game][0]}${s.node?.kind === 'risk' ? '<em class="hard">고난도</em>' : s.node?.kind === 'boss' ? '<em>마무리</em>' : ''}<em class="score9" aria-label="솜씨 0점" title="정답 행동 정확도와 연계 조작의 솜씨 (기예로 환산)">${icon('flair')}<b>0</b></em><button class="btn sm tip" data-act="hint"${tipOff(s) ? ' disabled' : ''}>${icon('bulb')}<span>귀띔 ${s.hints}</span></button></p><h1>${esc(x.ask)}</h1>${x.lines ? `<ul class="clue3">${x.lines.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}<p class="hinted" hidden></p></div>${kit(s, B, bank, cast)}</div><div class="time"><i></i></div><div class="field" data-era="${era}"><div class="scene3">${backdrop(era, PLACE[x.game] ?? 'hall', { old: era === 1 && z === 1 && i < 3, night: NIGHT.includes(x.game) })}</div><div class="stage"></div></div></section>`; paint(root);
  const bar = $('.time i', root), stage = $('.stage', root), mug = $('.mug', root); let mood = 'calm', finished = false, halt = false, froze = false, thaw = null, said = 0, quip = null, hits = s.combo ?? 0; const field = $('.field', root), view = $('.scene3', root); offs.push(air(view, x.game === 'fire' ? 'ember' : AIR(era, PLACE[x.game] ?? 'hall', NIGHT.includes(x.game)), { n: 12 })); setStreak(hits);
  const c = {
    q, bank, mate: s.mate, cast, calm, dead: false, sfx, read: 1.5 + (x.ask.length + (x.lines ?? []).join('').length) / 14, draft, keep: (a) => { if (!c.dead) onDraft(a.map(String)); },
    loop(fn) { const off = loop((dt) => { if (!c.dead && !halt && !froze) fn(dt); }); offs.push(off); return off; },
    after(sec, fn) { let t = sec; const off = loop((dt) => { t -= dt; if (t <= 0) { off(); if (!c.dead) fn(); } }); offs.push(off); return off; },
    wait: (sec) => new Promise((ok) => c.after(sec, ok)),
    bar(sec, fn) { if (has(B, s, 'slow')) sec *= 1.5; let left = sec; if (calm) { c.left = 0.5; bar.style.transform = 'none'; return { stop() {} }; } const off = loop((dt) => { if (halt || froze) return; left -= dt; c.left = Math.max(0, left / sec); bar.style.transform = `scaleX(${c.left})`; bar.classList.toggle('low', left < sec * 0.25); field.classList.toggle('hurry9', left > 0 && left < sec * 0.25); if (left <= 0) { off(); if (!c.dead) fn(); } }); const quit = () => { off(); field.classList.remove('hurry9'); }; offs.push(quit); return { stop: quit }; },
    hit(good) { // 맞고 틀린 순간. 0.1초 멈췄다가, 맞으면 배경이 튀며 조각이 흩어지고 틀리면 화면이 흔들린다
      thaw?.(); froze = true; thaw = hitstop(stage, (go) => c.after(0.1, go)); c.after(0.1, () => { froze = false; }); if (still()) froze = false; setStreak(hits = good ? hits + 1 : 0);
      if (good) { anim(view, [{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 300, { fill: 'none' }); const a = [...stage.querySelectorAll('.hero,.me,.walk6,.rider,.opmate')].find((e) => e.offsetWidth), G = stage.firstElementChild; if (a && G) { const [X, Y] = mid(a, G); burst(G, [X, Y - 20], ['#ffd400', '#fff', cast[lead].color], Math.min(18, 5 + hits * 2), 44 + Math.min(60, hits * 8)); } } else { quake(field, 7); field.classList.remove('ouch9'); void field.offsetWidth; field.classList.add('ouch9'); }
    },
    hear: (name, fn) => (ears[name] ??= []).push(fn), sig(name, ...v) {
      if(c.dead)return; if(name==='good')c.correctSteps++; else if(name==='bad')c.wrongSteps++;
      c.signalDepth++; try{for(const fn of ears[name]??[])fn(...v);}finally{c.signalDepth--; c.skillHUD();}
    }, end: null, // 기존 후속 조작 핸들러는 판정 이후 실행하지 않는다.
    face(m) { if (m === 'happy' || m === 'hurt') c.sig(m === 'happy' ? 'good' : 'bad'); if (m !== mood) { mood = m; mug.innerHTML = P(m); } if (m === 'happy' || m === 'hurt') { c.hit(m === 'happy'); c.say(word(cast, s.mate, era, m === 'happy' ? 1 : 2, s.log.length + said++)); if (m === 'happy') c.cheer(); } },
    era, art: 0, correctSteps: 0, wrongSteps: 0, linkedArt: 0, extraArt: 0, signalDepth: 0, left: 1, ratio: () => c.left,
    skillHUD(accuracy=0) {
      const old=c.art; c.art=skillQuality(accuracy,c.correctSteps,c.wrongSteps,c.linkedArt,c.extraArt);
      const m=$('.score9',root); if(m){$('b',m).textContent=c.art;m.setAttribute('aria-label',`솜씨 ${c.art}점 (최대 60)`);}return c.art-old;
    },
    fun(label, pts = 0, at = null, related = false) {
      if (c.dead) return; const G = stage.firstElementChild, g=G.getBoundingClientRect(), amount=Math.max(0,Math.round(pts));
      if(c.signalDepth||related)c.linkedArt=Math.min(SKILL,c.linkedArt+amount);else c.extraArt=Math.min(SKILL,c.extraArt+amount);
      const m=$('.score9',root), delta=c.skillHUD();pts=Math.max(0,delta);if(pts>0)anim(m,[{transform:'scale(1.35)'},{transform:'none'}],260,{fill:'none'});
      const [X, Y] = Array.isArray(at) ? at : at ? mid(at, G) : [G.clientWidth / 2, G.clientHeight * 0.4], d = el(`<span class="fun9${pts >= 20 ? ' big9' : ''}" aria-hidden="true">${esc(label)}${pts ? ` <b>+${Math.round(pts)}</b>` : ''}</span>`); G.append(d); const w = d.offsetWidth / 2 + 6; d.style.left = Math.max(w, Math.min(g.width - w, X)) + 'px'; d.style.top = Math.max(26, Math.min(G.clientHeight - 20, Y)) + 'px';
      anim(d, [{ transform: 'translate(-50%,-30%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.12)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,-110%)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,-190%)', opacity: 0 }], 980).then(() => d.remove());
    },
    paint: () => paint(stage), tapOnce: (e, sec) => new Promise((ok) => { let on = true; const end = (v) => { if (!on) return; on = false; e.removeEventListener('pointerdown', hit); removeEventListener('keydown', key); ok(v); }, hit = (v) => { v.preventDefault(); end(v); }, key = (v) => { if (v.key === ' ' || v.key === 'Enter') { v.preventDefault(); end(v); } }; e.addEventListener('pointerdown', hit); addEventListener('keydown', key); offs.push(() => end(null)); c.after(sec, () => end(null)); }), // 맞힌 뒤의 짧은 덤 놀이. 누르지 않으면 저절로 넘어간다
    say(t) { // 인물 곁에 뜨는 말풍선. 누르는 것을 막지 않는다
      quip?.remove(); const d = el(`<p class="quip" aria-hidden="true">${esc(t)}</p>`), free = ['dig', 'stone', 'patrol', 'map'].includes(x.game) || (stage.clientHeight < 420 && ['climb', 'arrow', 'gate'].includes(x.game)) || !stage.querySelector('.hero,.me,.walk6,.rider,.opmate'), ask = $('.ask', root), F = free ? ask : $('.field', root); /* 놀이판에 빈자리가 없으면 문제 쪽 얼굴 곁에서 말한다 */ F.append(d); d.classList.toggle('mugq', free); if (free) { quip = d; c.after(1.9, () => d.remove()); return; } quip = d; let left = 1.9; const put = () => { const f = F.getBoundingClientRect(), a = [...stage.querySelectorAll('.hero,.me,.walk6,.rider,.opmate')].find((e) => e.offsetWidth)?.getBoundingClientRect(); let l = 8, t2 = 8; d.classList.toggle('up', !a); if (a) { l = a.left + a.width / 2 - f.left - d.offsetWidth / 2; t2 = a.top - f.top - d.offsetHeight - 12; const side = t2 < 2 || ['catch', 'belt', 'fire'].includes(x.game); /* 머리 위로 글이 지나가는 놀이에서는 몸 옆에 띄운다 */ d.classList.toggle('side', side); if (side) { const r = a.right - f.left + 10, L = a.left - f.left - 14, R = f.width - r - 4; d.style.maxWidth = Math.max(112, L, R) + 'px'; l = R >= L ? r : L - d.offsetWidth + 4; t2 = a.top - f.top + (t2 < 2 ? 6 : a.height - d.offsetHeight); } } d.style.transform = `translate(${Math.round(Math.max(4, Math.min(f.width - d.offsetWidth - 4, l)))}px,${Math.round(Math.max(4, Math.min(f.height - d.offsetHeight - 4, t2)))}px)`; }; put();
      const off = loop((dt) => { left -= dt; if (left <= 0 || !d.isConnected) { off(); d.remove(); } else if (!c.dead) put(); }); offs.push(off);
    },
    cheer() { for (const e of stage.querySelectorAll('.hero:not([data-keep]),.rider .chibi-box,.opmate:not([data-keep])')) { e.innerHTML = portrait(s.mate, { cls: 'chibi', mood: 6 }); const g = e.firstElementChild; /* 원래 그림 그대로 활짝 웃으며 두 번 뛴다 */ anim(g, [['none', 0], ['scale(1.08,.88)', 0.12], ['translateY(-26%) scale(.95,1.06)', 0.32], ['scale(1.08,.9)', 0.54], ['translateY(-12%)', 0.74], ['none', 1]].map(([transform, offset]) => ({ transform, offset })), 700, { fill: 'none' }); c.after(0.8, () => { if (e.isConnected) e.innerHTML = chibi(s.mate); }); } }, key: (fn) => keys.push(fn), resize: (fn) => subs.push(fn),
    done(a) { if (finished || c.dead) return; finished = true; const g = grade(x, a); c.skillHUD(g); const art = mastery(g, c.art, s.hinted || !!s.fx?.veil); stop(); onDone(a, art); },
    kill() { c.dead = true; thaw?.(); offs.forEach((f) => f()); removeEventListener('keydown', onKey); ro.disconnect(); },
  };
  const onKey = (e) => { if (e.target.matches?.('input,textarea') || e.ctrlKey || e.metaKey || c.dead || halt) return; for (const k of keys) if (k(e)) { e.preventDefault(); return; } }; addEventListener('keydown', onKey);
  const ro = new ResizeObserver(() => { for (const f of subs) if (!c.dead) f(); }); ro.observe(stage); now = c;
  for (const ev of ['pointerdown', 'click']) stage.addEventListener(ev, (e) => { if (e.isTrusted && e.detail !== 0 && performance.now() - born < 320 / PACE) { e.stopPropagation(); e.preventDefault(); } }, true); // 앞 화면에서 거듭 누른 것은 넘긴다
  const tell = (v) => { const h = $('.hinted', root), t = says(v); h.hidden = !t; h.textContent = t; if (t) live(t); }, sync = (v) => { s = v; tell(v); const b = $('[data-act=hint]', root); b.disabled = tipOff(v); $('span', b).textContent = `귀띔 ${v.hints}`; top(hud(v, B)); const k = $('.kit', root); if (k) k.outerHTML = kit(v, B, bank, cast); }; tell(s);
  $('[data-act=hint]', root).addEventListener('click', () => { const v = onHint(); if (v) { c.face('hint'); sync(v); } });
  $('.ask', root).addEventListener('click', async (e) => {
    const b = e.target.closest('[data-skill],[data-co]'); if (!b || b.disabled || halt || finished || c.dead) return; const r = onSkill(b.dataset.skill ?? null); if (!r) return; halt = true;
    await cutin(root, { who: r.who, text: r.text, cast, sec: r.who.length > 1 ? 1.4 : 0.8 }); halt = false; if (c.dead) return; if (r.redraw) return r.redraw(); sync(r.s);
  });
  VIEW[x.game](stage, x, c); FLAIR[x.game]?.(stage, x, c, stage.firstElementChild); paint(stage); const lean = $('.hero,.trolley,.me', stage); if (lean) c.loop(() => { const u = parseFloat(lean.style.left); if (u >= 0) view.style.setProperty('--pan', ((u - 50) / 50).toFixed(2)); }); // 인물이 옆으로 가면 앞 풍경이 뒤 풍경보다 많이 밀린다
  if (['boss', 'risk'].includes(s.node?.kind) && !draft.length && !still()) { const b = el(`<div class="boss9 ${s.node.kind}" aria-hidden="true"><b>${s.node.kind === 'boss' ? '마무리' : '고난도'}</b></div>`); field.append(b); c.after(1.1, () => b.remove()); }
  if (!['stone', 'patrol', 'map'].includes(x.game) && $('.hero,.rider,.opmate', stage)) c.after(0.2, () => { if (!said) c.say(word(cast, s.mate, era, 0, s.log.length)); });
}
export function brief(root, game, onGo) { // 처음 하는 놀이는 방법부터 보여 준다
  const d = el(`<div class="cover"><div class="card brief" role="dialog" aria-modal="true" aria-label="${GAME[game][0]}"><div class="big">${icon(game)}</div><h2>${GAME[game][0]}</h2><p>${GAME[game][1]}</p><button class="btn pri" data-k="go">시작</button></div></div>`); root.append(d); const b = $('button', d); b.focus({ preventScroll: true }); b.addEventListener('click', () => { d.remove(); onGo(); }, { once: true });
}
const HELP = { keep: '체력을 지켰습니다', less: '체력을 1만 잃었습니다', hang: '체력 1을 남겼습니다', hint: '귀띔 +1', hp: '체력 +1' };
export const with3 = (bank, x) => { const l = others(bank, x); return l.length ? `<div class="with3"><h3>함께 나온 항목</h3><ul>${l.map(({ q, t }) => `<li><b>${esc(q.n)}</b>${x.from && Number(q.z[0]) === x.from ? '<small>다른 시대 손님</small>' : ''}${q.t ? `<small>${esc(q.t)}</small>` : ''}<span>${esc(t)}</span></li>`).join('')}</ul></div>` : ''; };
export const RANK = [90, 60, 30], medal = (v) => { const i = RANK.findIndex((k) => v >= k); return i < 0 ? '' : `<em class="md8 m${i}">${['금', '은', '동'][i]}</em>`; }; // 기예 메달. 급수와 상관없는 놀이 기록이다
export function verdict(root, { r, x, s, cast, B, bank, onNext, train, art = null }) { // 판정. 항목을 요약하고, 함께 나온 말이 누구의 이야기인지 알려 준다
  const q = bank.byId.get(x.id), mine = s.team ? fields(bank, B, { ...s, q: { id: x.id } })[0] : null, id = s.team ? (r.ok ? mine ?? s.team[0] : s.team[s.log.length % s.team.length]) : s.mate, c = cast[id], pct = Math.round(r.score * 100);
  const d = el(`<div class="cover low" role="dialog" aria-modal="true" aria-labelledby="vt"><div class="card verdict ${r.ok ? 'ok' : 'no'}"><header><span class="seal">${icon(r.ok ? 'ok' : 'no')}</span><h2 id="vt">${pct}점</h2><span class="fx">${train ? '연습' : r.ok ? '통과' : r.drop ? '평균에서 뺌' : r.hurt ? `체력 -${r.hurt}` : '실패'}</span></header>${art ? `<p class="art8${art.fresh ? ' new8' : ''}">${icon('flair')}기예 <b>${art.v}</b>${medal(art.v)}<small>${art.fresh ? '신기록' : `최고 ${art.best}`} · 포인트 +${art.points ?? 0}</small></p>` : ''}<div class="tell"><div class="mug" style="${tint(cast, id)}">${portrait(id, { mood: r.ok ? 'happy' : 'hurt', name: c.name, face: true })}</div><p class="bub"><b>${c.name}</b>${esc(word(cast, id, eraNow() || Number(q.z[0]), r.ok ? 1 : 2, s.log.length + 2))}</p>${r.help?.length ? `<p class="help9">${r.help.map(([m, k]) => `<span><b>${cast[m].name}의 ${cast[m].role}</b> ${HELP[k]}</span>`).join('')}</p>` : ''}</div><div class="memo3"><h3>${esc(q.n)}${q.t ? `<small>${esc(q.t)}</small>` : ''}</h3>${model(q, bank)}${with3(bank, x)}</div><footer><button class="btn pri" data-act="next">${train ? '한 판 더' : '계속'}</button></footer></div></div>`);
  $$('.cover', root).forEach((e) => e.remove()); root.append(d); const b = $('[data-act=next]', d); b.focus({ preventScroll: true }); b.addEventListener('click', () => { d.remove(); onNext(); }, { once: true }); live(`${r.ok ? '통과' : '실패'} ${pct}점`); if (pct === 100) air($('.card', d), 'confetti', { n: 26, sec: 1.8 }); else if (!r.ok) quake($('.card', d), 5);
}
