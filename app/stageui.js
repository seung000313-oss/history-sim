// 스테이지 화면: 첫 화면, 구역 안내와 편성, 통과 창, 새 동료, 별과 급수, 유형 연습 목록
import { $, esc, icon, stars, top, loop, live, still, PACE } from './ui.js';
import { portrait } from './art.js';
import { siteMap, siteArt } from './sites.js';
import { pixel } from './scene.js';
import { GAME } from './play.js';
import { findSub, tally, stageOpen, subOpen, owned, need, inField, score, crewSize } from '../core/stage.js';
import { faceOf, topic } from '../core/run.js';
import { IDS } from '../core/games.js';

export const ACT = { veil: ['귀띔', '답의 첫소리나 연도를 알려 줍니다'], cut: ['소거', '틀린 선지 두 개를 지웁니다'], guard: ['방호', '이 문제를 틀려도 체력을 지킵니다'], retry: ['재도전', '틀리면 다른 선지로 한 번 더 풉니다'], swap: ['교체', '다른 문제로 바꿉니다'], heal: ['회복', '체력을 1 채웁니다'] };
export const FIELD = { king: '왕과 정치', war: '사건과 전쟁', law: '제도와 조약', folk: '인물과 단체', art: '문화유산', land: '지역과 풍속' }, GRADE = ['', '3급', '2급', '1급'];
const look = (D, S) => (u) => ({ star: S.star[u.id], n: S.star[u.id] === undefined ? 0 : S.star[u.id] + 1, open: subOpen(D.B, S.star, u.id) }), full = (B) => B.stages[0].subs.length * 3;
export const range = (D, u) => [u.q * (D.B.steps - 2) + D.B.boss, u.q * D.B.steps + D.B.boss]; // 쉼터에 들르면 문제가 줄어든다
export const fieldNames = (D, k) => D.B.field[k].map((f) => FIELD[f] ?? D.B.stages[Number(f[1]) - 1].name);
const gateText = (D, n) => `${D.B.stages[n - 1].name}에서 별 ${D.B.star.pass}개, 구역마다 별 1개 이상`;

export function home(D, S, st, { mate, line, next, failed, legal }) {
  const B = D.B, T = B.stages[st - 1], t = tally(B, S.star, st), open = stageOpen(B, S.star, st), p = D.cast[mate], u = findSub(B, next), here = S.run?.sub ?? next, team = S.run?.team ?? [mate], R = S.run;
  top('<h1 class="logo">한국사 복구반</h1>', true);
  return `<main class="home s${st}"><div class="land"><div class="sky" aria-hidden="true">${'<i></i>'.repeat(3)}</div>
  <div class="stagebar"><button class="turn" data-stage="${st - 1}" aria-label="앞 시대"${st > 1 ? '' : ' disabled'}>${icon('left')}</button><div><b>${T.name}</b><span>${icon('star', 'on')}${t.sum} / ${full(B)}</span></div><button class="turn" data-stage="${st + 1}" aria-label="다음 시대"${st < B.stages.length ? '' : ' disabled'}>${icon('right')}</button></div>
  ${siteMap(T, look(D, S), here, team.map((m, i) => [m, here, i === 0]))}${open ? '' : `<p class="shutnote">${icon('lock')}${gateText(D, st - 1)}</p>`}</div>
  <section class="desk"><button class="fig" data-act="talk" aria-label="${p.name}에게 말 걸기">${portrait(mate, { name: p.name })}</button><div class="say"><p class="bub" id="talk"><b>${p.name}</b>${esc(p.hi[line % 3])}</p>${R ? `<button class="btn pri" data-act="resume">${R.sub ? `${R.sub} 이어서 풀기` : R.concept === 'exam' ? '모의고사 이어서' : '연습 이어서'}</button>` : `<button class="btn pri" data-go="sub:${next}">${next} ${u.name}</button>`}<div class="two"><button class="btn" data-go="exam">모의고사</button><button class="btn" data-go="dex">요약 노트</button></div></div></section>${failed ? '<p class="warn">저장 공간이 부족해 기록이 남지 않습니다. 저장 단추로 링크를 복사해 두십시오.</p>' : ''}<footer class="legal">${legal.map((v) => `<p>${v}</p>`).join('')}</footer></main>`;
}
const LEVEL = (B) => [['끝까지 풂', '통과'], [`${B.star.one * 100}점 이상`, '3급'], [`${B.star.two * 100}점 이상`, '2급'], [`${B.star.three * 100}점 이상`, '1급']];
const cond = (B, best) => `<ul class="cond">${LEVEL(B).map(([t, g], n) => `<li class="${best !== undefined && best >= n ? 'got' : ''}">${stars(n)}<span>${t}</span><small>${g}</small></li>`).join('')}</ul>`;
const fit = (D, k, u) => { const n = u.zones.flatMap((z) => D.bank.byZone.get(z)); return Math.round(n.filter((q) => inField(D.B.field[k], topic(D.bank, q))).length / n.length * 100); };
const ROLE = { 돌파: 'red', 체력: 'blue', 귀띔: 'yellow' };
export function mateCard(D, k, small, on, attr) { const p = D.cast[k]; return `<button class="pcard" ${attr} aria-pressed="${on}" style="--z:${p.tint}"><div class="pt">${portrait(k, { name: p.name })}</div><b>${p.name}<em class="role ${ROLE[p.role]}">${p.role}</em></b><small>${small}</small></button>`; }
export const roleTag = (p) => `<em class="role ${ROLE[p.role]}">${p.role}</em>`;
export function sub(D, S, id, pick) {
  const u = findSub(D.B, id), T = D.B.stages[u.stage - 1], open = subOpen(D.B, S.star, id), best = S.star[id], mine = owned(D.B, S.star), m = u.mate && D.cast[u.mate], solo = u.team === 1, deep = u.stage > 1, [lo, hi] = range(D, u), one = u.zones.length === 1, full = crewSize(D.B, S.star, u);
  top(`<h1>${id} ${u.name}</h1>`);
  const card = (k) => mateCard(D, k, deep ? `${ACT[D.B.act[k]][0]} · 담당 ${fit(D, k, u)}%` : `${D.cast[k].trait}`, pick.includes(k), solo ? `data-solo="${k}"` : `data-pick="${k}"`);
  return `<div class="subhead"><div class="lot">${pixel(`lot${id}${best}`, siteArt(T, u.i, best === undefined ? 0 : best + 1), 168, 184, 'px')}</div><div><p class="form">${T.name} ${u.i + 1}구역</p><p>${T.form}. 5지선다 ${lo}~${hi}문제</p></div><p class="games">${[...new Set([...u.games, ...u.boss])].map((g) => `<span>${icon(g)}${GAME[g][0]}</span>`).join('')}</p></div>
  ${one ? `<p class="two gap"><button class="btn" data-go="con:${u.zones[0]}">${icon('book')}요약 읽기</button><button class="btn" data-drill="${u.zones[0]}">${icon('redo')}5문제 연습</button></p>` : ''}<h2 class="sh">별과 급수</h2>${cond(D.B, best)}${m ? `<p class="prize">${mine.includes(u.mate) ? `${portrait(u.mate, { face: true })}<span>${m.name} 합류함</span>` : `<i class="shade">${portrait(u.mate, { face: true })}</i><span>처음 통과하면 새 동료가 합류합니다</span>`}</p>` : ''}
  ${open ? `<h2 class="sh">${solo ? '동료를 고르면 시작합니다' : `동료 ${full}명<small>${pick.length} / ${full}</small>`}</h2>${solo ? '' : '<p class="tip2">돌파, 체력, 귀띔을 한 명씩 넣으면 세 효과를 모두 받습니다. 담당 문제를 맞히면 협동 게이지가 더 찹니다.</p>'}<div class="cast team">${(deep ? [...mine].sort((a, b) => fit(D, b, u) - fit(D, a, u)) : mine).map(card).join('')}</div>${solo ? '' : `<div class="foot"><button class="btn pri" data-act="depart"${pick.length === full ? '' : ' disabled'}>파견 시작</button></div>`}` : `<p class="lockrow">${icon('lock')}${u.i ? `${u.stage}-${u.i}을 통과하면 열립니다` : `${gateText(D, u.stage - 1)}를 모으면 열립니다`}</p>`}`;
}
export function type(root, sel, text) { // 대사를 한 글자씩 찍는다. 누르면 바로 다 보인다
  const e = $(sel, root); let n = 0, done = false; const end = () => { if (done) return; done = true; off(); e.textContent = text; }, off = loop((dt) => { n += dt * 26; if (!e.isConnected) return off(); e.textContent = text.slice(0, Math.floor(n)); if (n >= text.length) end(); }); e.setAttribute('aria-label', text); if (still()) end(); return end;
}
export function clear(root, { D, u, ev, bond, bonds, onList, onNext, onAgain, onMap, next, sfx }) { // 동료가 나와 결과를 말하는 창
  const who = ev.team[ev.all % ev.team.length], p = D.cast[who], n = ev.star, mood = faceOf(D.B, n, bonds[who]), say = p.clear[mood - 1]; top(`<h1>${u.id} ${u.name}</h1>`);
  root.innerHTML = `<section class="clear n${n}" style="--z:${p.tint};--c:${p.color}"><div class="band" aria-hidden="true"></div><div class="actor">${portrait(who, { mood, name: p.name })}</div>${ev.team.length > 1 ? `<div class="mates2">${ev.team.filter((m) => m !== who).map((m) => portrait(m, { mood: faceOf(D.B, n, bonds[m]), face: true, name: D.cast[m].name })).join('')}</div>` : ''}
  <header><p>${n ? `${GRADE[n]} 합격` : '파견 완료'}</p><div class="big3" role="img" aria-label="별 3개 중 ${n}개">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}" style="--i:${i}">${icon('star')}</span>`).join('')}</div><p class="tl2"><b>${ev.score}점</b> · ${ev.all}문제 중 ${ev.ok}개 정답${ev.was !== null && ev.was > n ? ` · 최고 기록 별 ${ev.was}개` : ''}</p></header>
  <div class="talkbox"><b>${p.name}</b><p id="line"></p><small>${n < 3 ? `${GRADE[n + 1]}까지 ${score(need(D.B, ev.pts.all, n + 1), ev.pts.all) - ev.score}점` : '유산 복구 완료'} · <span class="got">호감도 ${ev.team.map((m) => `<span${bond.includes(m) ? ' class="up"' : ''}>${D.cast[m].name} +${ev.gain[m]}${bond.includes(m) ? '↑' : ''}</span>`).join('')}</span></small><div class="acts"><button class="btn" data-k="list">푼 문제</button><button class="btn" data-k="again">다시</button><button class="btn pri" data-k="next">${ev.mate ? '계속' : next ? '다음' : '지도'}</button></div></div></section>`;
  const end = type(root, '#line', say); live(`별 ${n}개. ${say}`); for (let i = 1; i <= n; i++) setTimeout(() => { if ($('.clear', root)) sfx(i === 3 ? 'win2' : 'thud'); }, (400 + i * 340) / PACE); if (!n) sfx('miss');
  $('.clear', root).addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return end(); ({ list: onList, again: onAgain, next: onNext ?? onMap })[k](); });
  $('[data-k=next]', root).focus({ preventScroll: true });
}
export function join(root, { D, who, onNext, sfx }) { // 새 동료 합류
  const p = D.cast[who]; top('<h1>새 동료</h1>'); root.innerHTML = `<section class="clear join" style="--z:${p.tint};--c:${p.color}"><div class="band" aria-hidden="true"></div><div class="actor">${portrait(who, { mood: 3, name: p.name })}</div><header><p>${p.job}</p><h2>${p.name}</h2><p class="tl2">${p.from}</p></header><div class="talkbox"><b>${p.name}</b><p id="line"></p><small>${ACT[D.B.act[who]][0]}: ${ACT[D.B.act[who]][1]}</small><div class="acts"><button class="btn pri" data-k="next">계속</button></div></div></section>`;
  const end = type(root, '#line', p.join); sfx('win'); live(`${p.name} 합류. ${p.join}`); $('.clear', root).addEventListener('click', (e) => (e.target.closest('[data-k]') ? onNext() : end())); $('[data-k]', root).focus({ preventScroll: true });
}
export function rules(D, S) {
  top('<h1>별과 급수</h1>'); const B = D.B;
  return `<section class="rule"><h2 class="sh">구역</h2>${cond(B)}<p>문제마다 배점이 1~3점이고, 맞힌 배점을 100점으로 바꿔 급수를 매깁니다. 틀리면 체력이 1, 고난도 구간에서는 2 줄고 0이 되면 통과하지 못합니다. 다시 하면 문항이 바뀌고 가장 좋은 기록만 남습니다.</p><h2 class="sh">시대</h2><p>별 ${full(B)}개 가운데 ${B.star.pass}개 이상, 구역마다 별 1개 이상을 모으면 다음 시대가 열립니다. 설정에서 모든 시대를 바로 열 수도 있습니다.</p><h2 class="sh">동료</h2><p>현대를 뺀 다섯 시대의 2, 4, 6구역을 처음 통과하면 한 명씩 합류합니다.</p></section>
  ${B.stages.map((st) => { const t = tally(B, S.star, st.id), ok = stageOpen(B, S.star, st.id); return `<section class="shelf rul"><h2>${st.name}<small>${ok ? `별 ${t.sum} / ${B.star.pass}${t.pass ? ' 통과' : ''}` : '잠김'}</small></h2><ul>${st.subs.map((v) => { const u = findSub(B, v.id), [lo, hi] = range(D, u); return `<li><button data-go="sub:${v.id}"><b>${v.id}</b><span>${v.name}</span>${S.star[v.id] === undefined ? `<small>${lo}~${hi}문제 · ${v.team}명${v.mate ? ' · 새 동료' : ''}</small>` : stars(S.star[v.id])}</button></li>`; }).join('')}</ul></section>`; }).join('')}`;
}
export function exam(D, S) { // 모의고사 안내
  top('<h1>모의고사</h1>'); const n = S.exam, g = n === null ? '' : n >= D.B.star.three * 100 ? '1급' : n >= D.B.star.two * 100 ? '2급' : n >= D.B.star.one * 100 ? '3급' : '불합격', on = S.run?.concept === 'exam';
  return `<div class="duo"><div class="fig">${portrait('teach', { name: D.cast.teach.name })}</div><p class="bub"><b>${D.cast.teach.name}</b>50문제예요. 답은 다 풀고 나서 한꺼번에 맞춰 봐요.</p></div>
  <dl class="nums"><div><dt>최고점</dt><dd>${n === null ? '없음' : `${n}점`}</dd></div>${n === null ? '' : `<div><dt>급수</dt><dd>${g}</dd></div>`}</dl><ul class="cond pair5"><li><span>모든 시대에서 50문항</span><small>시대순</small></li><li><span>귀띔과 기술 없음</span><small>체력도 줄지 않음</small></li><li><span>실제 시험 시간</span><small>80분</small></li></ul><p class="tip2">도중에 나가도 풀던 문제부터 잇습니다. 제한 시간은 재지 않습니다.${S.run && !on ? ' 새로 시작하면 하던 파견은 사라집니다.' : ''}</p>
  <div class="foot">${on ? `<button class="btn pri" data-act="resume">${S.run.log.length + 1}번부터 이어서</button>` : '<button class="btn pri" data-drill="exam">시험 시작</button>'}</div>`;
}
export function train(D) { // 유형 연습 목록
  top('<h1>유형 연습</h1>'); return `<p class="tip2">한 가지 유형만 이어서 풉니다. 기록과 체력에 영향을 주지 않습니다.</p><div class="trainl">${IDS.map((g) => `<button class="way" data-train="${g}">${icon(g)}<b>${GAME[g][0]}</b><small>${esc(GAME[g][1])}</small></button>`).join('')}</div>`;
}
