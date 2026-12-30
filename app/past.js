// 기출문제 아카이브. 발문과 선지는 원문 그대로 보이고, 자료 그림은 원래 주소에서 불러온다. 답안지는 실제 시험의 OMR 카드를 따른다
import { $, $$, esc, icon, live, loop, toast, top as bar } from './ui.js';
import * as X from '../core/past.js';
import { sfx } from './audio.js';
import * as PDF from './past-pdf.js';
import { findSub } from '../core/stage.js';

const NUM = '①②③④⑤', FIVE = [1, 2, 3, 4, 5], redo = new Set(); let C = null, list = null, year = '', sure = '';
export const wire = (c) => { C = c; };
const top = (t) => { bar(`<h1>${t}</h1>`); return ''; }, clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const out = (u, t) => (u ? `<a class="lnk" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>` : ''), day = (d) => d.replaceAll('-', '. ') + '.', pen = (v) => (v >= '1' && v <= '5' ? Number(v) : 0);
const strip = (r, line) => { // 회차 한 줄에 놓는 답안지. 칸 하나가 한 문항이다
  const p = { ok: '', no: '', nil: '' }; for (let n = 1; n <= X.N; n++) { const v = line[n - 1]; p[v === '0' ? 'nil' : X.mark(r.q.get(n), v) ? 'ok' : 'no'] += `M${(n - 1) * 5 + Math.floor((n - 1) / 10) * 3} 0h4v10h-4z`; } return `<svg class="strip" viewBox="0 0 261 10" preserveAspectRatio="none" aria-hidden="true">${Object.entries(p).map(([k, d]) => (d ? `<path class="${k}" d="${d}"/>` : '')).join('')}</svg>`;
};
export function past(D, S) {
  const sh = D.B.past, p = S.past, cur = p.cur && sh.byId.get(p.cur.id), at = X.at(sh, p.at && X.qid(...p.at)), n = (k) => X.gather(sh, p, k).reduce((s, v) => s + v.n.length, 0), ys = [...new Set(sh.list.map((r) => r.year))];
  const old = sh.list.at(-1), rows = sh.list.filter((r) => !year || String(r.year) === year);
  return `${top('기출문제 아카이브')}<p class="tip2">제${old.round}회(${old.year}년)부터 제${sh.list[0].round}회(${sh.list[0].year}년)까지 ${sh.list.length}회, ${(sh.list.length * X.N).toLocaleString('ko')}문항이 있습니다.</p>
  ${cur ? `<button class="btn pri wide" data-go="real">${cur.name} 실전 이어서</button>` : at ? `<button class="btn pri wide" data-go="gq:${at.k}">${at.r.name} ${at.x.n}번부터 이어서</button>` : ''}
  <div class="trio">${Object.entries(X.SETS).map(([k, t]) => `<button class="btn" data-go="set:${k}">${t} ${n(k)}</button>`).join('')}</div>
  <section class="shelf"><h2>시대별<small>자동으로 나눈 것이라 틀린 것이 있을 수 있습니다</small></h2><div class="trio">${D.B.stages.map((st) => `<button class="btn" data-go="set:e${st.id}">${st.name}</button>`).join('')}</div></section>
  <section class="shelf"><h2>회차별<label class="pickyear"><span class="sr">연도</span><select data-year><option value="">전체 연도</option>${ys.map((y) => `<option${String(y) === year ? ' selected' : ''}>${y}</option>`).join('')}</select></label></h2><div class="rounds">${rows.map((r) => { const b = X.best(p, r); return `<button class="round" data-go="card:${r.id}"><b>${r.name}</b><small>${day(r.date)}</small>${strip(r, X.lineOf(p, r.id))}<em>${b < 0 ? '' : `실전 ${b}점`}</em></button>`; }).join('')}</div></section>
  <p class="src6">문제의 저작권은 국사편찬위원회에 있습니다(공공누리 제4유형). 개인 학습용으로만 씁니다. 자료 그림은 CBT문제은행의 주소에서 바로 불러오므로 인터넷이 필요합니다. 정답은 문제은행의 공개 정답과 국사편찬위원회 정답표를 옮겼고 해설은 싣지 않았습니다.</p>`;
}
function omr(r, line, { graded, to }) { // 답안지 50칸. 칸을 누르면 그 문항으로 간다
  const cell = (x) => { const v = pen(line[x.n - 1]), seen = line[x.n - 1] !== '0', m = graded && seen ? X.mark(x, v) : undefined, word = !seen ? '빈칸' : graded ? (m ? '정답' : m === null ? '정답 미확인' : '오답') : v ? `${v}번` : '빈칸'; return `<li><button data-q="${to}:${x.n}" class="${m === false ? 'no' : m ? 'ok' : ''}" aria-label="${x.n}번 ${word}"><b>${x.n}</b>${FIVE.map((k) => `<i class="${k === v ? 'on' : ''}${graded && seen && x.a?.includes(k) ? ' key' : ''}">${k}</i>`).join('')}</button></li>`; };
  return `<ol class="omr">${[...r.q.values()].map(cell).join('')}</ol>`;
}
const links = (r) => `<p class="links">${out(r.url, '회차 원문')}${out(r.paper, '국사편찬위원회 자료')}${out(r.fix, '정답 정정 공지')}</p><p class="src6">정답 출처: ${esc(r.source)}</p>`;
export function card(D, S, id) {
  const r = D.B.past.byId.get(id); if (!r) return past(D, S); const p = S.past, line = X.lineOf(p, id), done = X.N - [...line].filter((v) => v === '0').length, s = X.score(r, line), h = p.hist[id] ?? [], mine = p.cur?.id === id;
  return `${top(r.name)}<div class="conhead one"><span>${day(r.date)} 시행. ${done ? `${done}문항을 풀어 ${s.ok}문항 맞혔습니다.` : '아직 풀지 않았습니다.'}</span></div><div class="two gap"><button class="btn pri" data-q="study:${id}">${done && done < X.N ? '이어서 풀기' : '한 문제씩 풀기'}</button><button class="btn" data-q="${mine ? 'real' : `ready:${id}`}">${mine ? '실전 이어서' : '실전 80분'}</button></div>
  ${omr(r, line, { graded: true, to: `at:${id}` })}${done ? `<button class="btn sm danger" data-q="blank:${id}">${sure === id ? '한 번 더 누르면 지워집니다' : '답안지 비우기'}</button>` : ''}${h.length ? `<h2 class="sh">실전 기록</h2><ul class="hist">${h.map((v, i) => { const c = X.score(r, v[2]); return `<li><button data-go="res:${id}:${i}"><b>${c.got}점</b><span>${X.gradeOf(r, c) ?? ''}</span><small>${new Date(v[0]).toLocaleDateString('ko')}, ${clock(v[1])}</small></button></li>`; }).join('')}</ul>` : ''}${links(r)}`;
}
export function set(D, S, kind) {
  const name = X.SETS[kind] ?? D.B.stages[Number(kind?.[1]) - 1]?.name; if (!name) return past(D, S); const g = X.gather(D.B.past, S.past, kind), n = g.reduce((s, v) => s + v.n.length, 0);
  return `${top(`${name} ${n}문항`)}${n ? `<button class="btn pri wide" data-q="open:${kind}">${kind === 'wrong' ? '처음부터 다시 풀기' : '차례로 풀기'}</button>${g.map(({ r, n: l }) => `<section class="wr"><h2>${r.name}<small>${r.year}년</small></h2><div class="nos">${l.map((i) => { const v = X.lineOf(S.past, r.id)[i - 1], m = v === '0' ? null : X.mark(r.q.get(i), v); return `<button data-q="open:${kind}:${X.qid(r.id, i)}" class="${m ? 'ok' : m === false ? 'no' : ''}" aria-label="${r.name} ${i}번${m ? ' 정답' : m === false ? ' 오답' : ''}">${i}</button>`; }).join('')}</div></section>`).join('')}` : `<p class="empty">${{ wrong: '틀린 문항이 없습니다.', star: '문항 화면의 별표를 누르면 여기에 모입니다.', memo: '문항 화면에서 메모를 쓰면 여기에 모입니다.' }[kind]}</p>`}`;
}

const chapterSub = (D, zone) => /^\d-\d$/.test(String(zone??'')) ? findSub(D.B,zone) : null;
const chapterGroup = (D,zone) => X.chapterGather(D.B.past,D.bank,chapterSub(D,zone)?.zones??[]);
const chapterList = (D,zone) => chapterGroup(D,zone).flatMap(({r,n})=>n.map(i=>X.qid(r.id,i)));
const scopeKey=(zone,k)=>zone?zone+':'+k:k;
const currentZone=()=>C.at.startsWith('gq:')?C.at.split(':')[2]:undefined;
const progress=(p,zone)=>zone?X.chapterProgress(p,zone):p;
const saveProgress=(p,zone)=>C.set(zone?X.setChapterProgress(C.S.past,zone,p):p);
export function chapter(D,S,zone){
  const u=chapterSub(D,zone); if(!u || u.foe)return past(D,S);
  const g=chapterGroup(D,zone), all=g.reduce((v,x)=>v+x.n.length,0), p=X.chapterProgress(S.past,zone);
  let done=0,correct=0;
  for(const {r,n} of g)for(const i of n){const v=X.lineOf(p,r.id)[i-1];if(v!=='0'){done++;if(X.mark(r.q.get(i),v)===true)correct++;}}
  return `${top('챕터 기출문제')}<section class="chapter6">
    <p class="chapter-id6">${esc(zone)} · ${esc(D.B.stages[u.stage-1].name)}</p><h2>${esc(u.name)}</h2>
    <p class="chapter-count6"><b>${all}문항</b><span>풀이 ${done} / ${all} · 정답 ${correct}</span></p>
    <progress value="${done}" max="${Math.max(1,all)}" aria-label="챕터 풀이 진행률"></progress>
    ${all?`<button class="btn pri wide" data-q="chapteropen:${zone}">${done&&done<all?'이어서 풀기':'차례로 풀기'}</button><button class="btn sm" data-q="chapterredo:${zone}">처음부터 다시 풀기</button>`:'<p class="tip2">이 챕터에 연결이 확인된 기출문제가 아직 없습니다.</p>'}
  </section>
  ${g.map(({r,n})=>`<section class="wr"><h2>${r.name}<small>${r.year}년 · ${n.length}문항</small></h2><div class="nos">${n.map(i=>{const v=X.lineOf(p,r.id)[i-1],m=v==='0'?null:X.mark(r.q.get(i),v);return `<button class="${m===true?'ok':m===false?'no':''}" data-q="chapteropen:${zone}:${X.qid(r.id,i)}" aria-label="${r.name} ${i}번">${i}</button>`}).join('')}</div></section>`).join('')}
  <p class="src6">기존 학습 항목과 연결이 확인된 문항입니다. 시대만 확인된 문제는 별도로 볼 수 있습니다.</p><div class="two gap"><button class="btn" data-go="set:e${u.stage}">시대 전체</button><button class="btn" data-go="past">전체 기출</button></div>`;
}

const pic = (u, alt, x) => `<img class="pic" src="${esc(u)}" alt="${alt}" data-src="${esc(x.url ?? '')}" loading="eager" decoding="async" referrerpolicy="no-referrer">`;
function paper(r, x, my, { graded }) {
  const who = `${r.name} ${x.n}번`, inline=PDF.spec(r,x), key = (k) => graded && (x.all || x.a?.includes(k)), face = (k) => inline ? '<span class="sr">원문 선지</span>' : (`${x.c?.[k - 1]?.trim() ? `<span>${esc(x.c[k - 1])}</span>` : ''}${x.pics ? pic(x.pics[k - 1], `${k}번 선지 그림`, x) : ''}` || '<span class="sr">선지는 시험지에 있습니다</span>');
  const body = inline ? `<h2 class="q5">${x.n}번${x.p ? ` [${x.p}점]` : ''}</h2>${PDF.panel(inline)}` : x.t ? `<h2 class="q5">${x.n}. ${esc(x.t)}</h2>${x.img ? `<figure>${pic(x.img, `${who} 자료`, x)}</figure>` : ''}` : `<h2 class="q5">${x.n}번${x.p ? ` [${x.p}점]` : ''}</h2><p class="pdf6">원문 자료가 연결되어 있지 않습니다.</p>`;
  return `<article class="paper5 q6${graded ? ' done5' : ''}">${body}<ol class="opts5${inline||!x.c ? ' bub6' : x.pics ? ' pics' : ''}"${graded ? '' : ` role="radiogroup" aria-label="${who} 선지"`}>${FIVE.map((k) => (graded ? `<li class="opt5${key(k) ? ' ok' : k === my ? ' no' : ''}"><b>${NUM[k - 1]}</b><div>${face(k)}</div>${key(k) ? icon('ok') : k === my ? icon('no') : ''}</li>` : `<li class="in6"><button class="opt5" role="radio" aria-checked="${k === my}" data-q="pick:${k}"${inline?' disabled':''} aria-label="${k}번 ${inline?'':esc(x.c?.[k - 1] ?? '')}"><b>${NUM[k - 1]}</b><div>${face(k)}</div></button></li>`)).join('')}</ol></article>`;
}
const near = (D, k, zone) => { // 앞뒤 문항. 모음에서 열었으면 모음 안에서 움직인다
  const scope=zone?chapterList(D,zone):list, i = scope?.indexOf(k) ?? -1; if (i >= 0) return [scope[i - 1], scope[i + 1], `${i + 1} / ${scope.length}`]; const { r, x } = X.at(D.B.past, k), v = (n) => (r.q.has(n) ? X.qid(r.id, n) : undefined); return [v(x.n - 1), v(x.n + 1), `${x.n} / ${X.N}`];
};
export function gq(D, S, k, zone) {
  const f = X.at(D.B.past, k); if (!f) return past(D, S); const { r, x } = f, p = progress(S.past,zone), v = redo.has(scopeKey(zone,k)) ? '0' : X.lineOf(p, r.id)[x.n - 1], graded = v !== '0', m = graded ? X.mark(x, v) : null, [a, b, n] = near(D, k, zone), star = p.star.includes(k), memo = p.memo[k] ?? '';
  return `${top(`${r.name}<small>${n}</small>`)}${zone?`<p class="chapter-stamp6">${esc(zone)} · ${esc(chapterSub(D,zone)?.name??'')}</p>`:''}${paper(r, x, pen(v), { graded })}${graded ? `<p class="say6 ${m ? 'ok' : 'no'}" role="status"><b>${m === null ? '정답 미확인' : m ? '정답' : '오답'}</b>${x.all ? '문항 오류로 응시자 모두 정답 처리되었습니다.' : x.a ? `정답은 ${x.a.map((i) => NUM[i - 1]).join(', ')}번입니다.` : '공개된 정답을 찾지 못했습니다.'}</p>` : ''}
  <div class="tools6"><button class="btn sm" data-q="star:${k}" aria-pressed="${star}">${icon('star')}${star ? '즐겨찾기 해제' : '즐겨찾기'}</button>${graded ? `<button class="btn sm" data-q="again:${k}">${icon('redo')}다시 풀기</button>` : ''}${out(x.url, '원문 보기')}</div><label class="memo6"><b>메모</b><textarea data-memo="${k}" rows="${memo ? 3 : 1}" maxlength="${X.MEMO}" placeholder="헷갈린 점을 적어 두십시오">${esc(memo)}</textarea></label>
  <nav class="foot nav6" aria-label="문항 이동"><button class="btn" data-q="hop:${a ?? ''}"${a ? '' : ' disabled'}>이전</button><button class="btn" data-q="${zone?`chapterlist:${zone}`:`sheet:${r.id}`}">${zone?'챕터 목록':'답안지'}</button><button class="btn${graded ? ' pri' : ''}" data-q="hop:${b ?? ''}"${b ? '' : ' disabled'}>다음</button></nav>`;
}
export function ready(D, S, id) {
  const r = D.B.past.byId.get(id); if (!r) return past(D, S); const cur = S.past.cur && D.B.past.byId.get(S.past.cur.id), pdf = [...r.q.values()].filter((x) => !x.t).length;
  return `${top(`${r.name} 실전`)}<ul class="rule6"><li>50문항을 80분 안에 풉니다. 정답과 점수는 제출한 뒤에 나옵니다.</li><li>앱을 닫아도 시간은 흐르고, 80분이 지나면 저절로 제출됩니다.</li><li>${r.level === '고급' ? '이 회차는 옛 고급 시험입니다. 70점부터 1급, 60점부터 2급입니다.' : '80점부터 1급, 70점부터 2급, 60점부터 3급입니다.'}</li>${pdf > 9 ? '<li>이 회차의 시험지는 게임 화면에서 읽습니다. 원문 자동 로딩이 막히면 시험지 파일을 한 번 가져오십시오.</li>' : ''}${cur ? `<li class="warn">풀던 ${cur.name} 실전은 지워집니다.</li>` : ''}</ul><div class="foot"><button class="btn pri" data-q="begin:${id}">시험 시작</button></div>`;
}
const timer = () => (C.S.past.cur ? X.left(C.S.past.cur, Date.now()) : 0);
export function real(D, S, v) { // 실전. v가 card면 답안지를 본다
  const c = S.past.cur; if (!c) return past(D, S); const r = D.B.past.byId.get(c.id), blank = [...c.a].filter((a) => a === '0').length, head = `<h1>${v === 'card' ? '답안지' : `${c.n} / ${X.N}`}</h1><span class="time6" role="timer">${clock(timer())}</span>`; bar(head);
  if (v === 'card') return `<p class="tip2">${blank ? `아직 표시하지 않은 문항이 ${blank}개 있습니다.` : '모든 문항에 표시했습니다.'}</p>${omr(r, c.a, { graded: false, to: 'turn' })}<div class="foot two"><button class="btn" data-q="turn:${c.n}">문제로 돌아가기</button><button class="btn pri" data-q="submit">${sure === 'submit' ? `빈칸 ${blank}개로 제출` : '제출하기'}</button></div>`;
  return `${paper(r, r.q.get(c.n), pen(c.a[c.n - 1]), { graded: false })}<nav class="foot nav6" aria-label="문항 이동"><button class="btn" data-q="turn:${c.n - 1}"${c.n > 1 ? '' : ' disabled'}>이전</button><button class="btn" data-q="realcard">답안지</button><button class="btn pri" data-q="${c.n < X.N ? `turn:${c.n + 1}` : 'realcard'}">${c.n < X.N ? '다음' : '제출하러 가기'}</button></nav>`;
}
export function res(D, S, id, i = 0) {
  const r = D.B.past.byId.get(id), h = S.past.hist[id]?.[Number(i) || 0]; if (!h) return past(D, S); const s = X.score(r, h[2]), g = X.gradeOf(r, s), line = h[2].replaceAll('0', '6');
  return `${top(`${r.name} 결과`)}<dl class="nums"><div><dt>점수</dt><dd>${s.got}<small> / ${s.max}</small></dd></div><div><dt>급수</dt><dd>${g ?? '미확인'}</dd></div><div><dt>맞힘</dt><dd>${s.ok}<small> / ${X.N}</small></dd></div><div><dt>걸린 시간</dt><dd>${clock(h[1])}</dd></div></dl>${s.unknown ? `<p class="tip2">정답이나 배점을 확인하지 못한 ${s.unknown}문항은 점수에서 뺐습니다.</p>` : ''}${omr(r, line, { graded: true, to: `at:${id}` })}<div class="foot two"><button class="btn" data-go="card:${id}">회차로 돌아가기</button><button class="btn pri" data-q="review:${id}:${Number(i) || 0}">틀린 문항 보기</button></div>`;
}
export function mount(k) { PDF.mount(); // 화면을 그린 뒤 붙이는 것. 실전 시계는 화면을 떠나면 스스로 멈춘다
  if (k !== 'submit' && !['card', 'real'].includes(k)) sure = ''; if (k !== 'real' || !C.S.past.cur) return; if (!timer()) return finish();
  let was = -1; const off = loop(() => { const e = $('.time6'); if (document.body.dataset.phase !== 'real' || !e) return off(); const t = timer(); if (t === was) return; was = t; e.textContent = clock(t); e.classList.toggle('late', t < 600); if (t === 600) live('10분 남았습니다'); if (!t) { off(); finish(); } });
}
function finish() { const id = C.S.past.cur.id, late = !timer(); C.set(X.submit(C.S.past, Date.now())); sure = ''; sfx('win'); C.hop(`res:${id}:0`); if (late) toast('80분이 지나 제출했습니다.'); }
export function act(cmd, taps = 0) { // 이 화면들의 단추. 두 번 누른 것의 두 번째가 새 화면의 선지에 닿으면 무시한다
  if (taps > 1 && cmd.startsWith('pick')) return;
  const [c, a, b] = cmd.split(':'), zone=currentZone(), p=progress(C.S.past,zone), here = C.at.split(':')[1], sh = C.D.B.past; if (!['submit', 'blank'].includes(c)) sure = '';
  const show = (k,z) => { const f = X.at(sh, k); saveProgress({ ...progress(C.S.past,z), at: [f.r.id, f.x.n] },z); }, enter = (k) => { show(k); C.go(`gq:${k}`); };
  if (c === 'chapteropen' || c === 'chapterredo') { const keys=chapterList(C.D,a); if(!keys.length)return; const cp=X.chapterProgress(C.S.past,a); if(c==='chapterredo')keys.forEach(k=>redo.add(scopeKey(a,k))); const todo=keys.find(k=>{const f=X.at(sh,k);return X.lineOf(cp,f.r.id)[f.x.n-1]==='0'||redo.has(scopeKey(a,k));}), key=b&&keys.includes(b)?b:c==='chapterredo'?keys[0]:todo??keys[0]; show(key,a); C.go(`gq:${key}:${a}`); }
  else if(c==='chapterlist') C.back();
  else if (c === 'hop' && a) { const z=currentZone(); show(a,z); C.hop(`gq:${a}${z?':'+z:''}`); } else if (c === 'at') { list = null; enter(X.qid(a, b)); }
  else if (c === 'study') { list = null; const n = [...X.lineOf(p, a)].findIndex((v) => v === '0'); enter(X.qid(a, n < 0 ? 1 : n + 1)); }
  else if (c === 'open') { list = X.gather(sh, p, a).flatMap(({ r, n }) => n.map((i) => X.qid(r.id, i))); if (a === 'wrong') list.forEach((k) => redo.add(k)); const todo = list.find((k) => { const f = X.at(sh, k); return X.lineOf(p, f.r.id)[f.x.n - 1] === '0'; }); if (list.length) enter(b ?? (a === 'wrong' ? list[0] : todo ?? list[0])); }
  else if (c === 'review') { const r = sh.byId.get(a), h = p.hist[a][Number(b)][2]; list = [...r.q.values()].filter((x) => X.mark(x, h[x.n - 1]) === false).map((x) => X.qid(a, x.n)); if (!list.length) return toast('틀린 문항이 없습니다.'); list.forEach((k) => redo.delete(k)); enter(list[0]); }
  else if (c === 'pick') { const n = Number(a); if (C.at.startsWith('real')) { sfx('tick'); C.set(X.pen(p, p.cur.n, n)); return C.redraw(`[data-q="pick:${n}"]`); } const f = X.at(sh, here); redo.delete(scopeKey(zone,here)); saveProgress(X.solve({ ...p, at: [f.r.id, f.x.n] }, f.r.id, f.x.n, n),zone); sfx(X.mark(f.x, n) === false ? 'bad' : 'good'); C.redraw('.nav6 .btn:last-child'); $('.say6')?.scrollIntoView({ block: 'nearest' }); }
  else if (c === 'again') { redo.add(scopeKey(zone,a)); C.redraw('[data-q="pick:1"]'); } else if (c === 'star') { saveProgress(X.flip(p, a),zone); C.redraw(`[data-q="star:${a}"]`); }
  else if (c === 'sheet') C.go(`card:${a}`); else if (c === 'ready') C.go(`ready:${a}`); else if (c === 'real') C.go('real');
  else if (c === 'blank') { if (sure !== a) { sure = a; return C.redraw(`[data-q="blank:${a}"]`); } sure = ''; const last = { ...p.last }; delete last[a]; C.set({ ...p, last }); C.redraw(); }
  else if (c === 'begin') { C.set(X.begin(p, a, Date.now())); C.hop('real'); } else if (c === 'turn') { C.set({ ...p, cur: { ...p.cur, n: Math.max(1, Math.min(X.N, Number(a))) } }); C.hop('real'); } else if (c === 'realcard') C.hop('real:card');
  else if (c === 'submit') { if (p.cur.a.includes('0') && sure !== 'submit') { sure = 'submit'; return C.redraw('[data-q="submit"]'); } finish(); }
}
export const typed = (e) => { if (e.dataset.memo) { const zone=currentZone();saveProgress(X.note(progress(C.S.past,zone),e.dataset.memo,e.value),zone); } }, chosen = (e) => { if (e.matches('[data-year]')) { year = e.value; C.redraw('[data-year]'); } };
addEventListener('error', (e) => { const i = e.target; if (!i.matches?.('img.pic')) return; const p = document.createElement('p'); p.className = 'lost6'; p.innerHTML = `그림을 불러오지 못했습니다. ${out(i.dataset.src, '원문에서 보기')}`; if (i.closest('button')) p.textContent = `${i.alt}을 불러오지 못했습니다`; i.replaceWith(p); }, true);
addEventListener('keydown', (e) => { if (!/^[1-5]$/.test(e.key) || e.ctrlKey || e.metaKey || e.target.matches?.('input,textarea,select')) return; const b = $$('.q6 [data-q^="pick:"]')[Number(e.key) - 1]; if (b) { e.preventDefault(); b.click(); } });
