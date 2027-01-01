// 스테이지 화면: 첫 화면, 구역 안내와 편성, 통과 창, 새 동료, 별과 급수, 놀이 연습 목록
import { balance } from '../core/housing.js';
import { air, flash, quake } from './stagefx.js';
import { $, esc, icon, stars, top, loop, live, still, PACE } from './ui.js';
import { portrait } from './art.js';
import { siteMap, siteArt } from './sites.js';
import { pixel } from './scene.js';
import { GAME, medal, RANK } from './play.js';
import { foe } from './foes.js';
import { lineup, roleOf, ROLES } from '../core/raid.js';
import { findSub, tally, stageOpen, subOpen, foeOpen, owned, inField, crewSize } from '../core/stage.js';
import { faceOf, topic } from '../core/run.js';
import { IDS } from '../core/games.js';

export const FIELD = { king: '왕과 정치', war: '사건과 전쟁', law: '제도와 조약', folk: '인물과 단체', art: '문화유산', land: '지역과 풍속' }, GRADE = ['', '3급', '2급', '1급'];
const look = (D, S) => (u) => ({ star: S.star[u.id], n: S.star[u.id] === undefined ? 0 : S.star[u.id] + 1, open: subOpen(D.B, S.star, u.id), walk: !!(D.B.world.zones[u.id] ?? D.B.world6?.zones[u.id]) && S.star[u.id] >= 1 }), full = (B) => B.stages[0].subs.length * 3;
export const range = (D, u) => [u.q * (D.B.steps - 2) + D.B.boss, u.q * D.B.steps + D.B.boss]; // 쉼터에 들르면 판이 줄어든다
export const fieldNames = (D, k) => D.B.field[k].map((f) => FIELD[f] ?? D.B.stages[Number(f[1]) - 1].name);
const gateText = (D, n) => `${D.B.stages[n - 1].name}에서 별 ${D.B.star.pass}개, 구역마다 별 1개 이상을 모으고 그림자를 물리치면 열립니다`;
function siege(D, S, n) { // 지도 아래의 그림자 칸. 별이 모자라면 검은 모습만 보인다
  const f = D.B.foes[n - 1], ok = foeOpen(D.B, S.star, n), won = S.star[f.id], t = tally(D.B, S.star, n); return `<button class="siege8${ok ? '' : ' shut8'}${won ? ' won8' : ''}" data-go="sub:${f.id}"><span>${foe(f.parts[0].k)}</span><b>${ok ? f.parts[0].name : '그림자'}</b><small>${won ? '격파함 · 다시 레이드' : ok ? '레이드' : t.bare ? `별 ${Math.min(t.sum, D.B.star.pass)} / ${D.B.star.pass} · 남은 구역 ${t.bare}` : `별 ${t.sum} / ${D.B.star.pass}`}</small></button>`;
}

export function home(D, S, st, { mate, line, next, failed, legal }) {
  const B = D.B, T = B.stages[st - 1], t = tally(B, S.star, st), open = stageOpen(B, S.star, st), p = D.cast[mate], u = findSub(B, next), at = S.run?.sub ?? next, here = at[0] === 'b' ? `${at[1]}-6` : at, team = S.run?.team ?? [mate], R = S.run;
  const examZone = here.startsWith(st + "-") ? here : (T.subs.find(x=>subOpen(B,S.star,x.id)&&!S.star[x.id])?.id ?? T.subs[0].id);
  top('<h1 class="logo">한국사 복구반</h1>', true);
  return `<main class="home s${st}"><div class="land"><div class="sky" aria-hidden="true">${'<i></i>'.repeat(3)}</div>
  <div class="stagebar"><button class="turn" data-stage="${st - 1}" aria-label="앞 시대"${st > 1 ? '' : ' disabled'}>${icon('left')}</button><div><b>${T.name}</b><span>${icon('star', 'on')}${t.sum} / ${full(B)}</span></div><button class="turn" data-stage="${st + 1}" aria-label="다음 시대"${st < B.stages.length ? '' : ' disabled'}>${icon('right')}</button></div>
  ${siteMap(T, look(D, S), here, team.map((m, i) => [m, here, i === 0]))}${open ? '' : `<p class="shutnote">${icon('lock')}${gateText(D, st - 1)}</p>`}${siege(D, S, st)}</div>
  <section class="desk"><button class="fig" data-act="talk" aria-label="${p.name}에게 말 걸기">${portrait(mate, { name: p.name })}</button><div class="say"><p class="bub" id="talk"><b>${p.name}</b>${esc(p.hi[line % 3])}</p>${R ? `<button class="btn pri" data-act="resume">${R.sub ? `${R.sub[0] === 'b' ? '레이드' : R.sub} 이어서 하기` : '연습 이어서'}</button>` : `<button class="btn pri" data-go="sub:${next}">${u.foe ? `${u.foe.parts[0].name.replace('의 그림자', '')} 격파` : `${next} ${u.name}`}</button>`}<div class="two"><button class="btn" data-go="chapterpast:${examZone}">기출문제</button><button class="btn" data-go="dex">요약 노트</button></div><button class="btn" data-go="housing">복구반 숙소 · ${balance(S.housing)} P</button></div></section>${failed ? '<p class="warn">저장 공간이 부족해 기록이 남지 않습니다. 저장 단추로 링크를 복사해 두십시오.</p>' : ''}<footer class="legal">${legal.map((v) => `<p>${v}</p>`).join('')}</footer></main>`;
}
const LEVEL = (B) => [['끝까지 함', '통과'], [`${B.star.one * 100}점 이상`, '3급'], [`${B.star.two * 100}점 이상`, '2급'], [`${B.star.three * 100}점 이상`, '1급']];
const cond = (B, best) => `<ul class="cond">${LEVEL(B).map(([t, g], n) => `<li class="${best !== undefined && best >= n ? 'got' : ''}">${stars(n)}<span>${t}</span><small>${g}</small></li>`).join('')}</ul>`;
const fit = (D, k, u) => { const n = u.zones.flatMap((z) => D.bank.byZone.get(z)); return Math.round(n.filter((q) => inField(D.B.field[k], topic(D.bank, q))).length / n.length * 100); };
export function mateCard(D, k, small, on, attr) { const p = D.cast[k]; return `<button class="pcard" ${attr} aria-pressed="${on}" style="--z:${p.tint}"><div class="pt">${portrait(k, { name: p.name })}</div><b>${p.name}<em class="role ${p.kind}">${p.role}</em></b><small>${small}</small></button>`; }
export const roleTag = (p) => `<em class="role ${p.kind}">${p.role}</em>`;
export function sub(D, S, id, pick) {
  if (id[0] === 'b') return boss(D, S, id, pick);
  const u = findSub(D.B, id), T = D.B.stages[u.stage - 1], open = subOpen(D.B, S.star, id), best = S.star[id], mine = owned(D.B, S.star), m = u.mate && D.cast[u.mate], solo = u.team === 1, deep = u.stage > 1, [lo, hi] = range(D, u), one = u.zones.length === 1, full = crewSize(D.B, S.star, u);
  top(`<h1>${id} ${u.name}</h1>`);
  const card = (k) => mateCard(D, k, `${D.cast[k].trait}${deep ? `<br><b class="act9">${D.cast[k].act[0]}</b>${D.cast[k].act[1]}<br>담당 ${fit(D, k, u)}%` : ''}`, pick.includes(k), solo ? `data-solo="${k}"` : `data-pick="${k}"`);
  return `<div class="subhead"><div class="lot">${pixel(`lot${id}${best}`, siteArt(T, u.i, best === undefined ? 0 : best + 1), 336, 368, 'px')}</div><div><p class="form">${T.name} ${u.i + 1}구역</p><p>${T.form}. 놀이 ${lo}~${hi}판</p></div><p class="games">놀이 ${new Set([...u.games, ...u.boss]).size}가지: ${[...new Set([...u.games, ...u.boss])].map((g) => GAME[g][0]).join(', ')}</p></div>
  ${one ? `<p class="two gap three"><button class="btn" data-go="gd:${u.zones[0]}">공략집</button><button class="btn" data-go="con:${u.zones[0]}">요약 노트</button><button class="btn" data-drill="${u.zones[0]}">5판 연습</button></p>` : ''}<h2 class="sh">별과 급수</h2>${cond(D.B, best)}${m ? `<p class="prize">${mine.includes(u.mate) ? `${portrait(u.mate, { face: true })}<span>${m.name} 합류함</span>` : `<i class="shade">${portrait(u.mate, { face: true })}</i><span>처음 통과하면 새 동료가 합류합니다</span>`}</p>` : ''}
  ${open ? `<h2 class="sh">${solo ? '동료를 고르면 시작합니다' : `동료 ${full}명<small>${pick.length} / ${full}</small>`}</h2>${solo ? '' : '<p class="tip2">특성은 늘 켜져 있고 기술은 놀이 중에 눌러서 씁니다. 능력은 열여덟 명이 모두 다릅니다. 담당 항목에서 통과하면 협동 게이지가 더 찹니다.</p>'}<div class="cast team">${(deep ? [...mine].sort((a, b) => fit(D, b, u) - fit(D, a, u)) : mine).map(card).join('')}</div>${solo ? '' : `<div class="foot"><button class="btn pri" data-act="depart"${pick.length === full ? '' : ' disabled'}>파견 시작</button></div>`}` : `<p class="lockrow">${icon('lock')}${u.i ? `${u.stage}-${u.i}을 통과하면 열립니다` : `${gateText(D, u.stage - 1)}`}</p>`}`;
}
function boss(D, S, id, pick) { // 레이드 준비. 보스의 기술과 막는 법, 네 명 편성, 복원할 기록을 보여 준다
  const u = findSub(D.B, id), B = D.B, R = B.raid, open = subOpen(B, S.star, id), mine = lineup(B, S.star), own = owned(B, S.star), F = R.foes[id]; top('<h1>그림자 레이드</h1>');
  const head = u.foe.parts.map((p, i) => `<section class="foec8${open ? '' : ' shut8'}"><div>${foe(p.k)}</div><div><h2>${open ? p.name : '아직 보이지 않는 그림자'}</h2>${open ? `<p class="form">${p.title}${u.foe.parts.length > 1 ? ` · ${i ? '2단계부터' : '1단계'}` : ''}</p><p>${p.fact}</p>` : ''}</div></section>`).join('') + '<p class="tip2">그림자는 지워진 기록이 뭉쳐 이름만 빌린 것이고 실제 인물이 아닙니다. 그림자의 말은 지어낸 것입니다.</p>';
  if (!open) return `${head}<p class="lockrow">${icon('lock')}이 시대에서 별 ${B.star.pass}개, 구역마다 별 1개 이상을 모으면 겨룰 수 있습니다</p>`;
  const moves = F.moves.map(([n, k], i) => `<li><b>${n}</b><em class="mk8 ${k}">${R.kinds[k].n}</em><small>${i + 1}단계부터</small><span>${R.kinds[k].tip}</span></li>`).join(''), has = (r) => pick.some((m) => roleOf(B, m) === r), lack = [!has('tank') && '탱커', !has('heal') && '힐러', !has('main') && !has('sub') && '딜러'].filter(Boolean);
  const card = (k) => { const p = D.cast[k], s = R.skills[k]; return `<button class="pcard rc8" data-pick="${k}" aria-pressed="${pick.includes(k)}" style="--z:${p.tint}"><div class="pt">${portrait(k, { name: p.name })}</div><b>${p.name}</b><small><b class="act9">${s.n}</b>${s.cd}초<br>${s.d}${own.includes(k) ? '' : '<br>이번 싸움만 도와줍니다'}</small></button>`; };
  return `${head}<h2 class="sh">보스의 기술</h2><ul class="mv8">${moves}</ul>
  <p class="arm9"><b>이 시대의 무기: ${R.arms[u.stage - 1][0]}</b>${R.arms[u.stage - 1][2]} 동료는 저마다 맡은 시대의 무기로 평타를 칩니다.</p><details class="pre9"><summary>복원할 기록 미리 보기</summary>${F.fix.map((x, i) => `<h3>${i + 1}단계가 끝나면: ${x.t}</h3>${x.kind === 'order' ? `<ol>${x.l.map(([, v, y]) => `<li><b>${y}</b>${v}</li>`).join('')}</ol>` : `<p>${x.s.replace(/\{([^}]+)\}/g, '<mark>$1</mark>')}</p>`}`).join('')}</details>
  <h2 class="sh">파티 ${u.team}명<small>${pick.length} / ${u.team}</small></h2><div class="slot9">${Array.from({ length: u.team }, (_, i) => (pick[i] ? `<span style="--z:${D.cast[pick[i]].tint}">${portrait(pick[i], { face: true })}<small>${R.roles[roleOf(B, pick[i])].n}</small></span>` : '<span class="none9"><small>빈자리</small></span>')).join('')}</div>
  <p class="tip2">${pick.length < u.team ? '아래에서 동료를 누르면 들어오고, 한 번 더 누르면 빠집니다.' : lack.length ? `${lack.join(', ')}가 없습니다. 이대로도 싸울 수 있지만 어렵습니다.` : '역할이 고르게 갖춰졌습니다.'}</p><p class="two"><button class="btn" data-act="party">추천 편성</button></p>
  ${ROLES.map((r) => { const l = mine.filter((m) => roleOf(B, m) === r); return l.length ? `<h3 class="rh8"><em class="rt8 ${r}">${R.roles[r].n}</em><small>${R.roles[r].d}</small></h3><div class="cast team">${l.map(card).join('')}</div>` : ''; }).join('')}<div class="foot"><button class="btn pri" data-act="depart"${pick.length === u.team ? '' : ' disabled'}>${pick.length === u.team ? '레이드 시작' : `${u.team - pick.length}명 더 고르기`}</button></div>`;
}
export function type(root, sel, text) { // 대사를 한 글자씩 찍는다. 누르면 바로 다 보인다
  const e = $(sel, root); let n = 0, done = false; const end = () => { if (done) return; done = true; off(); e.textContent = text; }, off = loop((dt) => { n += dt * 26; if (!e.isConnected) return off(); e.textContent = text.slice(0, Math.floor(n)); if (n >= text.length) end(); }); e.setAttribute('aria-label', text); if (still()) end(); return end;
}
export function clear(root, { D, u, ev, bond, bonds, onList, onNext, onAgain, onMap, next, sfx }) { // 동료가 나와 결과를 말하는 창
  const who = ev.team[ev.all % ev.team.length], p = D.cast[who], n = ev.star, mood = faceOf(D.B, n, bonds[who]), say = p.clear[mood - 1]; top(`<h1>${u.id} ${u.name}</h1>`);
  root.innerHTML = `<section class="clear n${n}" style="--z:${p.tint};--c:${p.color}"><div class="band" aria-hidden="true"></div><div class="actor">${portrait(who, { mood, name: p.name })}</div>${ev.team.length > 1 ? `<div class="mates2">${ev.team.filter((m) => m !== who).map((m) => portrait(m, { mood: faceOf(D.B, n, bonds[m]), face: true, name: D.cast[m].name })).join('')}</div>` : ''}
  <header><p>${n ? `${GRADE[n]} 합격` : '파견 완료'}</p><div class="big3" role="img" aria-label="별 3개 중 ${n}개">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}" style="--i:${i}">${icon('star')}</span>`).join('')}</div><p class="tl2"><b>${ev.score}점</b> · ${ev.all}판 중 ${ev.ok}판 통과${ev.was !== null && ev.was > n ? ` · 최고 기록 별 ${ev.was}개` : ''}</p></header>
  <div class="talkbox"><b>${p.name}</b><p id="line"></p><small>${n < 3 ? `${GRADE[n + 1]}까지 ${Math.round([D.B.star.one, D.B.star.two, D.B.star.three][n] * 100) - ev.score}점` : '유산 복구 완료'} · ${ev.cloth ? `고를 옷 +${ev.cloth}벌 · ` : ''}<span class="got">호감도 ${ev.team.map((m) => `<span${bond.includes(m) ? ' class="up"' : ''}>${D.cast[m].name} +${ev.gain[m]}${bond.includes(m) ? '↑' : ''}</span>`).join('')}</span></small><div class="acts"><button class="btn" data-k="list">놀이 기록</button><button class="btn" data-k="again">다시</button><button class="btn pri" data-k="next">${ev.mate ? '계속' : next ? '다음' : '지도'}</button></div></div></section>`;
  const end = type(root, '#line', say); live(`별 ${n}개. ${say}`); for (let i = 1; i <= n; i++) setTimeout(() => { const s = $('.clear', root); if (!s) return; sfx(i === 3 ? 'win2' : 'thud'); quake($('header', s), 3 + i * 2, 200); if (i === 3) { flash(s); air(s, 'confetti', { n: 44, sec: 3 }); } }, (400 + i * 340) / PACE); if (!n) sfx('miss');
  $('.clear', root).addEventListener('click', (e) => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return end(); ({ list: onList, again: onAgain, next: onNext ?? onMap })[k](); });
  $('[data-k=next]', root).focus({ preventScroll: true });
}
export function join(root, { D, who, onNext, sfx }) { // 새 동료 합류
  const p = D.cast[who], mood = D.B.story.flatMap((x) => x.l).filter(([w]) => w === who)[0]?.[2] ?? 3; top('<h1>새 동료</h1>'); root.innerHTML = `<section class="clear join" style="--z:${p.tint};--c:${p.color}"><div class="band" aria-hidden="true"></div><div class="actor unveil in-${p.enter}"><span>${portrait(who, { mood, name: p.name })}</span></div><header><p>${p.job}</p><h2>${p.name}</h2><p class="tl2">${p.from}</p></header><div class="talkbox"><b>${p.name}</b><p id="line"></p><small>특성 ${p.role}: ${p.trait}<br>기술 ${p.act[0]}: ${p.act[1]}</small><div class="acts"><button class="btn pri" data-k="next">계속</button></div></div></section>`;
  const end = type(root, '#line', p.join); sfx('win'); { const s = $('.clear', root); setTimeout(() => { if (s.isConnected) { flash(s, { times: p.enter === 'bolt' ? 2 : 1, top: 0.6 }); if (p.enter === 'drop') quake(s, 7); air(s, 'confetti', { n: 26, sec: 2.4 }); } }, 480 / PACE); } live(`${p.name} 합류. ${p.join}`); $('.clear', root).addEventListener('click', (e) => (e.target.closest('[data-k]') ? onNext() : end())); $('[data-k]', root).focus({ preventScroll: true });
}
export function rules(D, S) {
  top('<h1>별과 급수</h1>'); const B = D.B;
  return `<section class="rule"><h2 class="sh">구역</h2>${cond(B)}<p>한 판은 100점이고 60점부터 통과입니다. 모든 판의 평균으로 급수를 매깁니다. 통과하지 못하면 체력이 1, 고난도 구간에서는 2 줄고 0이 되면 통과하지 못합니다. 다시 하면 놀이와 항목이 바뀌고 가장 좋은 기록만 남습니다.</p><h2 class="sh">시대</h2><p>별 ${full(B)}개 가운데 ${B.star.pass}개 이상, 구역마다 별 1개 이상을 모으면 그 시대의 그림자가 나타납니다. 네 명이 파티를 짜 그림자를 물리치면 시대의 창이 열려 다음 시대로 갑니다. 설정에서 모든 시대를 바로 열 수도 있습니다.</p><h2 class="sh">동료</h2><p>현대를 뺀 다섯 시대의 2, 4, 6구역을 처음 통과하면 한 명씩 합류합니다.</p><h2 class="sh">기예</h2><p>정답률로 기본 점수를 받고, 귀띔 없이 해결하거나 놀이 과정에서 솜씨를 발휘하면 보너스가 붙습니다. 판정을 통과하면 점수에 따라 최대 20 기예 포인트를 받습니다. 연습은 신기록 상승분만 지급됩니다. 기예 포인트로 숙소 가구와 장식을 구입하세요. 급수와 체력에는 영향이 없습니다. </p><h2 class="sh">스킨</h2><p>별을 1개 받을 때마다 동료의 옷 한 벌을 고릅니다. 별을 1개 이상 받은 시대의 옷만 고를 수 있습니다. 옷은 겉모습만 바꿉니다.</p></section>
  ${B.stages.map((st) => { const t = tally(B, S.star, st.id), ok = stageOpen(B, S.star, st.id); return `<section class="shelf rul"><h2>${st.name}<small>${ok ? `별 ${t.sum} / ${B.star.pass}${t.pass ? ' 통과' : ''}` : '잠김'}</small></h2><ul>${st.subs.map((v) => { const u = findSub(B, v.id), [lo, hi] = range(D, u); return `<li><button data-go="sub:${v.id}"><b>${v.id}</b><span>${v.name}</span>${S.star[v.id] === undefined ? `<small>${lo}~${hi}판 · ${v.team}명${v.mate ? ' · 새 동료' : ''}</small>` : stars(S.star[v.id])}</button></li>`; }).join('')}</ul></section>`; }).join('')}`;
}
const TITLE = [[80, '명인'], [55, '명수'], [30, '재주꾼'], [10, '손재주꾼'], [0, '견습']];
export function train(D, S) { // 놀이 연습 목록
  top('<h1>놀이 연습</h1>'); const v = IDS.map((g) => S.arts[g] ?? 0), sum = v.reduce((a, n) => a + (n ? 3 - RANK.findIndex((k) => n >= k) : 0) % 4, 0); return `<p class="tip2">놀이 서른 가지를 골라서 합니다. 별과 체력에는 영향이 없고 기예 기록은 남습니다. 신기록 상승분은 숙소 포인트로 지급됩니다.</p><p class="art8 sum8">${icon('flair')}칭호 <b>${TITLE.find(([n]) => sum >= n)[1]}</b><small>금 ${v.filter((n) => n >= 90).length} · 은 ${v.filter((n) => n >= 60 && n < 90).length} · 동 ${v.filter((n) => n >= 30 && n < 60).length}</small></p><div class="trainl">${IDS.map((g) => `<button class="way" data-train="${g}">${icon(g)}<b>${GAME[g][0]}${medal(S.arts[g] ?? 0)}</b><small>${esc(GAME[g][1])}${S.arts[g] ? `<br>기예 최고 ${S.arts[g]}` : ''}</small></button>`).join('')}</div>`;
}
