// 문제 한 장. 발문, 자료, 선지 다섯 개를 시험지처럼 보이고, 답을 내면 같은 자리에서 선지마다 주인을 알려 준다
import { $, $$, esc, icon, el, loop, live, top } from './ui.js';
import { hintOf, keyOf, cutOf } from '../core/games.js';
import { portrait } from './art.js';
import { relic } from './relics.js';
import { ACT } from './stageui.js';
import { ready, fields, EXAM } from '../core/run.js';
import { sfx } from './audio.js';

export const GAME = {
  fact: ['자료 판독', '자료의 주인을 찾고 옳은 설명을 고릅니다'], saryo: ['사료 해석', '사료를 읽고 옳은 설명을 고릅니다'], name: ['명칭 찾기', '단서를 보고 이름을 고릅니다'], bogi: ['보기 고르기', '<보기>에서 옳은 것을 모두 찾습니다'], relic: ['문화유산', '설명에 맞는 그림을 고릅니다'],
  order: ['순서 나열', '일어난 순서를 맞춥니다'], when: ['연표', '연표의 빈칸에서 시기를 고릅니다'], between: ['사이 시기', '두 사건 사이의 일을 고릅니다'], map: ['지도', '지도에서 지역을 고릅니다'],
};
const NUM = '①②③④⑤', tint = (cast, m) => `--z:${cast[m].tint}`;
let now = null, land = null;
export const setLand = (m) => { land = m; };
export const stop = () => { now?.(); now = null; };
export function hud(s, B) {
  const k = s.node?.kind; if (k === 'train') return '<h1>유형 연습</h1>'; if (s.concept === 'exam') return `<h1>모의고사 ${Math.min(EXAM.length, s.log.length + (s.phase === 'judged' ? 0 : 1))} / ${EXAM.length}</h1>`; if (k === 'drill') return `<h1>구역 연습 ${Math.min(5, s.log.length + (s.phase === 'judged' ? 0 : 1))} / 5</h1>`;
  return `<span class="hp" role="img" aria-label="체력 ${s.hp}">${Array.from({ length: s.max }, (_, i) => icon('heart', i < s.hp ? 'on' : '')).join('')}</span><span class="combo"${s.combo > 1 ? '' : ' hidden'}>${s.combo} 연속</span>`;
}
export function cutin(root, { who, text, cast, sec = 1 }) { // 기술과 협동을 쓸 때 동료가 화면을 가로지른다
  const d = el(`<div class="cutin" aria-hidden="true"><div style="${tint(cast, who[0])}">${who.map((m) => portrait(m, { mood: who.length > 1 ? 5 : 3 })).join('')}<p>${esc(text)}</p></div></div>`); root.append(d); sfx(who.length > 1 ? 'win2' : 'high'); live(text);
  return new Promise((ok) => { let t = sec, off = loop((dt) => { t -= dt; if (t <= 0 || !d.isConnected) go(); }); const go = () => { off(); d.remove(); ok(); }; d.addEventListener('click', go); });
}
const kit = (s, B, bank, cast) => (s.team ? `<div class="kit">${s.team.map((m) => `<button data-skill="${m}" class="${fields(bank, B, s).includes(m) ? 'mine' : ''}" style="${tint(cast, m)}"${ready(bank, B, s, m) ? '' : ' disabled'} aria-label="${cast[m].name} ${ACT[B.act[m]].join(': ')}">${portrait(m, { face: true })}<span>${ACT[B.act[m]][0]}</span></button>`).join('')}${s.team.length > 1 ? `<button class="co" data-co style="--g:${s.gauge / B.gauge * 100}%"${s.gauge >= B.gauge ? '' : ' disabled'}>협동 ${s.gauge}/${B.gauge}</button>` : ''}</div>` : '');
const owner = (bank, id) => { const q = bank.byId.get(id); return `${esc(q.n)}${q.t ? `<i>${esc(q.t)}</i>` : ''}`; };
function mapArt(pins, key) { // 한반도와 둘레의 땅. 좌표는 위도와 경도에서 바로 옮긴다
  const p = pins.map(([la, lo]) => [(lo - land.lon) * land.kx, (land.lat - la) * land.ky]), B = 11;
  return `<svg class="land5" viewBox="0 0 ${land.w} ${land.h}" role="img" aria-label="한반도 지도. 북쪽에서 남쪽으로 가, 나, 다, 라, 마"><g class="off"><path d="${land.cn}"/><path d="${land.jp}"/></g><path class="ko" d="${land.ko}"/>${p.map(([x, y], i) => `<circle class="hit" data-pin="${i}" cx="${x + (x > land.w - 45 ? -14 : 12)}" cy="${y}" r="32"/>`).join('')}${p.map(([x, y], i) => `<g class="pin${key === i ? ' key' : ''}" data-pin="${i}"><circle cx="${x}" cy="${y}" r="${B * 0.5}"/><g transform="translate(${x + (x > land.w - 45 ? -26 : 24)} ${y})"><rect x="-19" y="-14" width="38" height="28"/><text y="6.500" text-anchor="middle">(${'가나다라마'[i]})</text></g></g>`).join('')}</svg>`;
}
export function sheet(bank, x, { done = false } = {}) { // 자료 상자. done이면 주인을 적는다
  const m = x.mat, lines = (m.lines ?? []).map(esc), by = (v) => (done && v.who ? `<small class="by">${owner(bank, v.who)}</small>` : '');
  const body = m.kind === 'talk' ? `<ul class="talks">${lines.map((t) => `<li>${t}</li>`).join('')}</ul>` : m.kind === 'src' ? `<blockquote>${m.mark ? `<h2>${m.mark === '(가)' ? '(가)' : `<u>${esc(m.mark)}</u>`}</h2>` : ''}${lines.map((t) => `<p>${t}</p>`).join('')}</blockquote>` : m.kind === 'seq' ? '' : m.kind === 'note' ? `<div class="note5"><h2>${esc(m.title)}${m.mark === '(가)' || m.mark === undefined ? ': (가)' : m.mark ? `: <u>${esc(m.mark)}</u>` : ''}</h2><ul>${lines.map((t) => `<li>${t}</li>`).join('')}</ul></div>` : `<div class="note5"><ul>${lines.map((t) => `<li>${t}</li>`).join('')}</ul></div>`;
  const box = !m.box ? '' : m.kind === 'seq' ? `<ol class="seq5">${m.box.map((v, i) => `<li><b>(${'가나다'[i]})</b><span>${esc(v.t)}${by(v)}</span></li>`).join('')}</ol>` : `<div class="bogi5"><h2>&lt;보기&gt;</h2><ol>${m.box.map((v, i) => `<li><b>${'ㄱㄴㄷㄹ'[i]}.</b><span>${esc(v.t)}${by(v)}</span></li>`).join('')}</ol></div>`;
  const line = m.marks ? `<ol class="line5">${m.marks.map((v, i) => `<li><b>${v.y || (done ? Math.floor(bank.byId.get(v.who).y) : '')}</b><span>${esc(bank.byId.get(v.who).n)}</span></li>${i < 5 ? `<li class="gap5${done && x.opts[i].ok ? ' key' : ''}">(${'가나다라마'[i]})</li>` : ''}`).join('')}</ol>` : '';
  return `${body}${box}${line}${m.pins ? mapArt(m.pins, done ? keyOf(x) : -1) : ''}`;
}
const COL = { relic: ' pics', when: ' r5', map: ' r5', bogi: ' r3' }, ask = (x) => esc(x.ask).replace('&#60;보기&#62;', '<span class="nb">&#60;보기&#62;</span>'), face = (x, o) => (o.art ? relic(o.art) : `<span>${esc(o.t)}</span>`);
const from = (x) => `<p class="from5">${!x.from ? '새로 만든 문제입니다.' : `${x.from.name}의 ${x.from.whole ? '발문과 선지' : '선지'}입니다. ${x.from.whole ? '자료는' : '발문과 자료는'} 새로 만들었습니다.<button class="lnk" data-go="gq:${x.from.id}-${x.from.n}">원래 문항 보기</button>`}</p>`;
export function review(bank, x, my = -1) { // 채점한 문제. 선지마다 누구의 이야기인지 적는다
  const k = keyOf(x), q = bank.byId.get(x.id), why = (o) => (o.place ? `<small class="by">${esc(o.place)}</small>` : o.who && !(x.game === 'name' && !bank.byId.get(o.who).t) ? `<small class="by">${x.game === 'name' ? esc(bank.byId.get(o.who).t) : owner(bank, o.who)}</small>` : '');
  return `<div class="paper5 done5" data-game="${x.game}"><h1 class="q5">${ask(x)}</h1><div class="mat5">${sheet(bank, x, { done: true })}</div><ol class="opts5${x.game === 'relic' ? ' pics' : ''}">${x.opts.map((o, i) => `<li class="opt5${i === k ? ' ok' : i === my ? ' no' : ''}"><b>${NUM[i]}</b><div>${face(x, o)}${why(o)}</div>${i === k ? icon('ok') : i === my ? icon('no') : ''}</li>`).join('')}</ol><div class="memo5"><h2>${esc(q.n)}${q.t ? `<small>${esc(q.t)}</small>` : ''}</h2><ul>${q.c.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>${from(x)}</div></div>`;
}
export function start(root, { x, s, B, bank, cast, onDone, onHint, onSkill, draft = [], onDraft = () => {} }) {
  stop(); const lead = s.team?.[0] ?? s.mate, gone = new Set(draft.map(Number)); let my = -1, halt = false, over = false; const exam = s.concept === 'exam';
  const says = (v) => [v.hinted || v.fx?.veil ? hintOf(bank, x) : '', [v.fx?.guard && '방호 중', v.fx?.retry && '재도전 준비'].filter(Boolean).join(', ')].filter(Boolean).join('\n'), tipOff = (v) => !v.hints || v.hinted || v.fx?.veil;
  top(hud(s, B)); root.innerHTML = `<section class="play quiz" data-game="${x.game}"><div class="head5"><div class="mug" style="${tint(cast, lead)}">${portrait(lead, { mood: 'calm', face: true })}</div><p class="gname">${icon(x.game)}${GAME[x.game][0]}<em>${x.pts}점</em>${x.from ? '<em class="tag6">기출</em>' : ''}${s.node?.kind === 'risk' ? '<em class="hard">고난도</em>' : s.node?.kind === 'boss' ? '<em>마무리</em>' : ''}</p>${exam ? '' : `<button class="btn sm tip" data-act="hint"${tipOff(s) ? ' disabled' : ''}>${icon('bulb')}<span>귀띔 ${s.hints}</span></button>`}</div>
  <div class="scroll5"><div class="paper5"><h1 class="q5">${ask(x)}</h1><p class="hinted" hidden></p><div class="mat5">${sheet(bank, x)}</div><ol class="opts5${COL[x.game] ?? ''}" role="radiogroup" aria-label="선지">${x.opts.map((o, i) => `<li><button class="opt5" role="radio" aria-checked="false" data-o="${i}"><b>${NUM[i]}</b>${face(x, o)}</button><button class="cut5" data-cut="${i}" aria-label="${i + 1}번 지우기" aria-pressed="false">${icon('close')}</button></li>`).join('')}</ol></div></div>
  <div class="tail5">${kit(s, B, bank, cast)}<button class="btn pri" data-k="submit" disabled>답을 고르십시오</button></div></section>`;
  const go = $('[data-k=submit]', root), opts = $$('[data-o]', root), show = () => { opts.forEach((b, i) => { b.setAttribute('aria-checked', i === my); b.parentElement.classList.toggle('gone', gone.has(i)); b.nextElementSibling.setAttribute('aria-pressed', gone.has(i)); }); $$('.pin', root).forEach((g, i) => g.classList.toggle('mine', i === my)); go.disabled = my < 0; go.textContent = my < 0 ? '답을 고르십시오' : `${NUM[my]} 제출`; };
  const pick = (i) => { if (halt || over) return; if (my === i) return submit(); my = i; gone.delete(i); sfx('tick'); show(); onDraft([...gone]); }, submit = () => { if (halt || over || my < 0) return; over = true; stop(); onDone([String(my)]); }, strike = (i) => { if (halt || over) return; if (!gone.delete(i)) { gone.add(i); if (my === i) my = -1; } show(); onDraft([...gone]); };
  const onKey = (e) => { if (e.target.matches?.('input,textarea') || e.ctrlKey || e.metaKey || $('.cover', root)) return; if (/^[1-5]$/.test(e.key)) { e.preventDefault(); pick(Number(e.key) - 1); } else if (e.key === 'Enter' && my >= 0 && !e.target.closest?.('button')) { e.preventDefault(); submit(); } }; addEventListener('keydown', onKey); now = () => { over = true; removeEventListener('keydown', onKey); };
  const tell = (v) => { const h = $('.hinted', root), t = says(v); h.hidden = !t; h.textContent = t; if (t) live(t); if (v.fx?.cut) { cutOf(x).forEach((i) => { gone.add(i); if (my === i) my = -1; }); onDraft([...gone]); } show(); }, sync = (v) => { s = v; tell(v); const b = $('[data-act=hint]', root); if (b) { b.disabled = tipOff(v); $('span', b).textContent = `귀띔 ${v.hints}`; } top(hud(v, B)); const k = $('.kit', root); if (k) k.outerHTML = kit(v, B, bank, cast); };
  tell(s); $('[data-act=hint]', root)?.addEventListener('click', () => { const v = onHint(); if (v) sync(v); });
  $('.quiz', root).addEventListener('click', async (e) => {
    const pin = e.target.closest('[data-pin]'); if (pin && !halt && !over) { my = my === Number(pin.dataset.pin) ? -1 : my; return pick(Number(pin.dataset.pin)); } const b = e.target.closest('button'); if (!b || b.disabled || halt || over) return; const d = b.dataset; if (d.o) return e.detail > 1 && my < 0 ? undefined : pick(Number(d.o)); /* 앞 화면에서 거듭 누른 것이 선지에 닿으면 무시한다 */ if (d.cut) return strike(Number(d.cut)); if (d.k === 'submit') return submit(); if (!d.skill && d.co === undefined) return;
    const r = onSkill(d.skill ?? null); if (!r) return; halt = true; await cutin(root, { who: r.who, text: r.text, cast, sec: r.who.length > 1 ? 1.4 : 0.8 }); halt = false; if (r.redraw) return r.redraw(); if (!over) sync(r.s);
  });
}
export function verdict(root, { r, x, my, s, cast, B, bank, onNext, train }) {
  const mine = s.team ? fields(bank, B, { ...s, q: { id: x.id } })[0] : null, id = s.team ? (r.ok ? mine ?? s.team[0] : s.team[s.log.length % s.team.length]) : s.mate, c = cast[id], line = c[r.ok ? 'good' : 'bad'][s.log.length % 3];
  root.innerHTML = `<section data-game="${x.game}" class="play quiz judged ${r.ok ? 'ok' : 'no'}"><div class="head5"><div class="mug" style="${tint(cast, id)}">${portrait(id, { mood: r.ok ? 'happy' : 'hurt', name: c.name, face: true })}</div><p class="bub"><b>${c.name}</b>${esc(line)}</p></div><div class="scroll5">${review(bank, x, my)}</div><div class="tail5 row5"><span class="seal">${icon(r.ok ? 'ok' : 'no')}</span><h2 id="vt">${r.ok ? '정답' : '오답'}<small>${train ? '연습' : r.ok ? `+${x.pts}점` : r.hurt ? `체력 -${r.hurt}` : `정답 ${NUM[keyOf(x)]}`}</small></h2><button class="btn pri" data-act="next">${train ? '다른 문제' : '계속'}</button></div></section>`;
  const b = $('[data-act=next]', root); b.focus({ preventScroll: true }); let used = false; b.addEventListener('click', () => { if (used) return; used = true; onNext(); }); live(`${$('#vt', root).textContent}. 정답 ${keyOf(x) + 1}번`);
}
