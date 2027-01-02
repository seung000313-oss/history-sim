import { $, $$, esc, icon, live, top, toast, SEED, loopCount } from './ui.js';
import { IDS, index, makeRound, makeStoredRound, grade, fits } from '../core/games.js';
import { newRun, choose, answer, advance, round, hint, useSkill, coop, faceOf, auto, has, restOf } from '../core/run.js';
import { bondLevel } from '../core/bond.js';
import { findSub, owned, nextSub, stageOpen, subOpen, settle, pairOf, crewSize, wear, takeSuit, hasSuit } from '../core/stage.js';
import { buy, place, reward, moveFurniture, storeFurniture, moveRug, moveWall, toggleResident } from '../core/housing.js';
import { housing,setHouseTab,selectHouseItem } from './housing.js';
import { empty } from '../core/save.js';
import { portrait, chibi, setCast, setEra, setWorn, eraNow } from './art.js';
import { paint } from './scene.js';
import * as K from './book.js';
import * as P from './play.js';
import * as U from './stageui.js';
import * as DB from './store.js';
import * as G from './past.js';
import * as T from './tale.js';
import * as A from './duel.js';
import * as R from './roam.js';
import { raid, tally as sumUp } from './raid.js';
import { lineup, suggest } from '../core/raid.js';
import { due, told, foeTales } from '../core/story.js';
import { shelf } from '../core/past.js';
import { unlock as openLock } from './lock.js';
import { title } from './title.js';
import { sfx, setSound, setMusic, setTune, unlock } from './audio.js';

const app = $('#app'), D = {}; let S, at = 'home', trail = [], line = 0, shown = 1, pick = [], after = null, offer = null, fresh = false, prompt = null; // prompt: 브라우저가 준 설치 창
// fresh: 새 판을 내려받아 다시 열기만 하면 되는 상태
const load = async (f) => { const r = await fetch(`data/${f}.json`); if (!r.ok) throw Error(f); return r.json(); };
document.documentElement.classList.toggle('app', navigator.standalone === true || matchMedia('(display-mode:standalone)').matches); // 홈 화면에서 연 앱
const keep = () => { DB.keep(S); }, seed = () => SEED ?? crypto.getRandomValues(new Uint32Array(1))[0], phase = (p) => { document.body.dataset.phase = p; }, toTop = () => { app.scrollTop = 0; };
const LEGAL = ['개인 학습용으로 만든 비공식 창작물입니다. 국사편찬위원회, 한국사능력검정시험, HoYoverse(COGNOSPHERE)와 「원신」과 제휴하거나 승인을 받지 않았습니다. 언급한 명칭과 상표는 각 권리자의 것입니다.', '등장인물의 이름과 이야기는 새로 지었고 그림은 이미지 생성 도구로 만들었습니다. 실존 인물이나 다른 작품의 인물이 아닙니다. 시대마다 나오는 그림자는 기록 속 인물의 이름을 빌린 허구이며 그림자의 말도 지어냈습니다. 지도의 건물과 유물은 특징만 살려 새로 그렸으며 실제 모습과 다릅니다.', '기출문제 아카이브의 발문, 선지, 정답은 한국사능력검정시험 기출이며 저작권은 국사편찬위원회에 있습니다(공공누리 제4유형). 놀이에 나오는 설명은 새로 썼습니다.', '사실과 다른 내용이 있을 수 있습니다. 시험 준비에는 교과서와 우리역사넷 같은 공식 자료를 함께 확인하십시오. 급수는 이 게임 안의 점수이며 실제 시험 결과를 보장하지 않습니다.', '학습 기록은 이 기기의 브라우저에만 저장되고 외부로 보내지 않습니다. 기출문제 아카이브의 자료 그림은 CBT문제은행(cbtbank.kr)에서 불러옵니다. 이어하기 링크에는 학습 기록이 들어 있습니다. 글꼴: Pretendard, Galmuri (SIL OFL 1.1).'];

// 화면 이동. at은 지금 화면, trail은 지나온 화면이다
const FIND = { housing, menu: K.menu, rules: U.rules, train: U.train, dex: K.dex, wrong: K.wrong, people: K.people, closet: K.closet, guide: K.guide, gd: K.chapter, stat: K.stat, load: K.load, sets: K.settings, con: K.concept, who: K.person, install: () => K.install(!!prompt), past: G.past, chapterpast: G.chapter, card: G.card, tales: T.tales, set: G.set, gq: G.gq, ready: G.ready, real: G.real, res: G.res };
function render() {
  P.stop(); R.leave(); setEra(0); const [k, v, w] = at.split(':'); try { sessionStorage.setItem('history-sim:at', at); } catch { /* 없어도 된다 */ }
  if (k === 'run') return S.run ? draw() : home(); if (k === 'practice') return practice(v); if (k === 'home') return home();
  if (k === 'sub') { const u = findSub(D.B, v); if (!u) return home(); phase('sub'); setEra(u.stage); pick = pick.filter((m) => (u.foe ? lineup : owned)(D.B, S.star).includes(m)).slice(0, u.team); if (u.team === 1) pick = [S.mate]; app.innerHTML = `<main class="page p-sub">${U.sub(D, S, v, pick)}</main>`; paint(app); return toTop(); }
  if (k === 'roam') return roam(v); if (k === 'end' || !FIND[k]) return home(); if (k === 'gd' && D.guide.list.some((g) => g.z === v)) { S.guide = { ...S.guide, at: v }; keep(); } if (k === 'who') { S.read = { ...S.read, [v]: bondLevel(D.B, S.bond[v] ?? 0) }; } phase(k); app.innerHTML = `<main class="page p-${k}">${FIND[k](D, S, v, w)}</main>`; if (k === 'gd') paint(app); toTop(); G.mount(k);
}
function go(to) { if (to === at) return render(); const was = at; if (to === 'home') trail = []; else if (at !== 'end') trail.push(at); at = to; if (to.startsWith('sub:') && !was.startsWith('sub:')) pick = to[4] !== 'b' ? S.team : S.party.length ? suggest(D.B, S.star, S.party) : suggest(D.B, S.star); render(); if (was === 'home' && at !== 'home') history.pushState({ in: 1 }, ''); }
function back() { const t = $('.tale [data-k=skip]', app); if (t) return t.click(); const c = $('.cover [data-act=stay]', app); if (c) return c.click(); at = trail.pop() ?? 'home'; if (at === 'run' && !S.run) at = 'home'; render(); }
const hop = (to) => { at = to; render(); }, redraw = (sel) => { const y = app.scrollTop; render(); app.scrollTop = y; if (sel) $(sel, app)?.focus({ preventScroll: true }); }; // hop은 지나온 화면에 남기지 않고 옮긴다
G.wire({ D, get S() { return S; }, get at() { return at; }, set(p) { S = { ...S, past: p }; keep(); }, go, hop, back, redraw });
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; if (['menu', 'install'].includes(at)) render(); }); addEventListener('appinstalled', () => { prompt = null; toast('홈 화면에 설치했습니다.'); });
addEventListener('popstate', () => { if (at === 'home') return; back(); if (at !== 'home') history.pushState({ in: 1 }, ''); });

function start() { // 시작 화면. 누르면 최근에 하던 시대의 지도가 나온다
  const run = S.run?.sub, id = run || nextSub(D.B, S.star), u = findSub(D.B, id), n = D.B.stages.filter((s, i) => stageOpen(D.B, S.star, s.id + 1) || (i === D.B.stages.length - 1 && s.subs.every((v) => S.star[v.id]))).length;
  at = 'title'; trail = []; phase('title'); $('#top').hidden = true; setEra(u.stage); title(app, { cast: D.cast, done: n, note: Object.keys(S.star).length || S.run ? `${D.B.stages[u.stage - 1].name} ${id}${run ? ' 하던 중' : ''}` : '첫 번째 이야기', sfx, onStart: () => home() });
}
const landOf = (id) => (D.B.world6?.zones[id] ? D.B.world6 : D.B.world), walkable = (id) => !!landOf(id).zones[id] && S.star[id] >= 1; // 별을 하나라도 받은 마을은 들어가 걸을 수 있다
function roam(id, from = null, arrive = false) { // 걷는 동안 다른 구역으로 넘어가면 at도 따라간다
  if (!walkable(id)) return home(); phase('roam'); setEra(Number(id[0])); const late = landOf(id) === D.B.world6; toTop(); R.enter(app, { id, D: landOf(id), M: late ? D.chart6 : D.chart, arrive, other: D.B.world6 ? (late ? { id: '5-6', name: '옛 지도' } : { id: '6-1', name: '현대' }) : null, onCross: (v) => roam(v, null, true), did: (v) => S.work[v] ?? [], onWork(v, k) { S.work = { ...S.work, [v]: [...new Set([...(S.work[v] ?? []), k])] }; keep(); }, names: (v) => findSub(D.B, v).name, cast: D.cast, joined: owned(D.B, S.star), bank: D.bank, me: S.mate, star: S.star, found: (v) => S.roam[v] ?? [], told: S.lore, onLore(k) { S.lore = [...new Set([...S.lore, k])]; keep(); }, from, sfx, next: (v) => (subOpen(D.B, S.star, v) ? v : nextSub(D.B, S.star)), onZone(v, era) { at = `roam:${v}`; setEra(era); try { sessionStorage.setItem('history-sim:at', at); } catch { /* 없어도 된다 */ } }, onFind(v, k) { S.roam = { ...S.roam, [v]: [...new Set([...(S.roam[v] ?? []), k])] }; keep(); }, onPlay: (v) => go(`sub:${v}`), onAgain: (v) => go(`sub:${v}`) });
}
function home(stay = false) {
  if (fresh && !offer) { fresh = false; keep(); try { sessionStorage.setItem('history-sim:at', 'again'); } catch { /* 시작 화면이 한 번 더 나올 뿐이다 */ } return location.reload(); }
  P.stop(); R.leave(); phase('home'); at = 'home'; trail = []; const next = nextSub(D.B, S.star); if (S.run?.sub && !stay) shown = findSub(D.B, S.run.sub).stage; setEra(shown);
  app.innerHTML = U.home(D, S, shown, { mate: S.mate, line, next: subOpen(D.B, S.star, next) ? next : '1-1', failed: DB.failed, legal: LEGAL }); paint(app); if (D.B.stages[0].subs.some((u) => walkable(u.id))) R.warm(D.B.world);
  const l = S.run || offer || location.hash.startsWith('#s=') ? [] : due(D.B, S); if (l.length) tale(l, () => home(true));
}
function tale(l, then) { // 새로 열린 메인 스토리
  phase('tale'); T.tell(app, { cast: D.cast, list: l.map((x) => T.main(D.B, x)), sfx, onEnd() { S = told(S, l); keep(); then(); } });
}
function retell(id) { // 스토리 메뉴에서 다시 보기
  const [k, v] = id.split(':'); if (k === 'tab') return hop(`tales:${v}`); const x = k === 'g' ? D.guide.list.find((g) => g.z === v && g.scene) : k === 'ep' ? T.mine(D, id) : [...D.B.story, ...foeTales(D.B)].find((s) => s.id === id), was = document.body.dataset.phase; if (!x) return;
  phase('tale'); T.tell(app, { cast: D.cast, list: [k === 'g' ? T.scene(x) : k === 'ep' ? x : T.main(D.B, x)], sfx, onEnd() { phase(was); $(`[data-tale="${id}"]`, app)?.focus({ preventScroll: true }); } });
}
function begin(opt) { S.run = newRun(D.bank, D.B, S.log, S.tick, { seed: seed() + S.tick * (SEED === null ? 0 : 977), day: S.day, calm: S.set.calm, ...opt }); if (S.run.v === 1) S.mate = opt.mate; S.draft = null; keep(); trail = opt.sub ? ['home', `sub:${opt.sub}`] : trail.filter((v) => v !== 'run'); if (!opt.sub && at !== 'run' && at !== 'end') trail.push(at); at = 'run'; render(); }
const enter = (id, team) => { if (id[0] === 'b') S.party = team; else S.team = team.length > 1 ? team : S.team; const go9 = () => begin({ mate: team[0], team, sub: id }), l = id[0] === 'b' ? scene9('foe', id) : []; if (l.length) tale(l, go9); else go9(); };
const scene9 = (k, id) => foeTales(D.B).filter((x) => x.id === `${k}:${id[1]}` && !S.tale.includes(x.id)); // 그림자 장면은 처음 한 번만 저절로 나온다
const step = () => { S.run = advance(D.bank, D.B, S.log, S.tick, S.run); keep(); draw(); };
const eraOf = (s) => (s.sub ? findSub(D.B, s.sub).stage : 0);
function draw() { // 파견 상태에 맞는 화면 하나를 그린다
  const s = S.run; if (!s) return home(); at = 'run'; setEra(eraOf(s)); toTop();
  if (s.v === 3) return s.phase === 'end' ? finish(s) : clash(s); if (s.phase === 'route' || s.phase === 'rested') return route(s); if (s.phase === 'end') return finish(s); if (s.phase === 'judged') return step();
  const x = round(D.bank, s), key = `${s.q.id}:${s.q.seed}`, play = () => P.start(app, { x, s: S.run, B: D.B, bank: D.bank, cast: D.cast, calm: S.set.calm, by: auto(D.B, S.log, S.run), onDone, draft: S.draft?.k === key ? S.draft.a : [], onDraft(a) { S.draft = a.length ? { k: key, a } : null; keep(); }, onHint() { const n = hint(S.run); if (n === S.run) return null; S.run = n; keep(); return n; }, onSkill: skill }); show(x, play);
}
function show(x, play) { // 처음 보는 놀이면 방법을 먼저 알린다
  P.stop(); if (S.seen.includes(x.game)) { phase('play'); return play(); } phase('brief'); top(S.run && at === 'run' ? P.hud(S.run, D.B) : '<h1>놀이 연습</h1>'); app.innerHTML = ''; P.brief(app, x.game, () => { S.seen = [...S.seen, x.game]; keep(); phase('play'); play(); });
}
function skill(who) { // who가 없으면 협동
  const was = S.run, n = who ? useSkill(D.bank, D.B, S.log, S.tick, was, who) : coop(D.B, was); if (n === was) return null; S.run = n; keep();
  if (who) return { s: n, who: [who], text: `${D.cast[who].name}: ${D.cast[who].act[0]}`, redraw: n.q !== was.q ? draw : null }; const pair = pairOf(D.B, was.team), two = pair ?? was.team.slice(0, 2); return { s: n, who: two, text: `${two.map((m) => D.cast[m].name).join(', ')} 협동${pair ? ': 재도전까지' : ''}` };
}
function clash(s) { // 그림자와의 레이드. 상태는 늘 S.run에 두고 저장은 raid가 정한 때에만 한다
  P.stop(); phase('raid'); raid(app, { B: D.B, s, cast: D.cast, sfx, onState(n, save) { if (at !== 'run') return; S.run = n; if (save && n.phase !== 'end') keep(); }, onEnd(n) { if (at !== 'run' || S.run !== n) return; finish(n); } });
}
function skillUp(g, v) { const best = S.arts[g] ?? 0, fresh = v > best; if (fresh) S.arts = { ...S.arts, [g]: v }; return { v, best: Math.max(best, v), fresh: fresh && v >= 30 }; } // 놀이마다 기예 최고 기록을 남긴다
async function onDone(a, art = 0) {
  const x = round(D.bank, S.run), r = answer(D.bank, D.B, S.log, S.tick, S.run, a, art); if (!r.result) return; const rec = r.result.retry ? null : skillUp(x.game, art); if(rec){const gain=reward(S.housing,art,r.result.ok);S.housing=gain.h;rec.points=gain.points;} S.run = r.s; S.log = r.log; S.tick = r.tick; S.draft = null; keep();
  if (r.result.retry) { phase('again'); const q = S.run.q, who = S.run.team.find((m) => D.B.act[m] === (r.result.fresh ? 'redo' : 'retry')) ?? S.run.team[0]; await P.cutin(app, { who: [who], text: r.result.fresh ? '다른 항목으로 다시' : '새 문제로 한 번 더', cast: D.cast }); if (at === 'run' && S.run?.q === q) draw(); return; }
  sfx(r.result.ok ? 'good' : 'bad'); phase('report'); top(P.hud(r.s, D.B)); P.verdict(app, { r: r.result, x, s: S.run, cast: D.cast, B: D.B, bank: D.bank, art: rec, onNext: step });
}
function route(s) {
  P.stop(); const p = D.cast[s.mate], rest = s.phase === 'rested', host = rest ? (s.team ? s.team.find((m) => ['nurse', 'armor'].includes(D.B.skill[m])) ?? s.mate : s.mate) : s.mate, h = D.cast[host], word = P.road(D.cast, host, eraOf(s), rest || s.hp <= 2 ? -1 : s.step); phase(rest ? 'rested' : 'route'); top(P.hud(s, D.B));
  const card = (o, i) => (o.kind === 'rest' ? `<button class="way rest" data-way="${i}">${icon('cup')}<b>쉼터</b><small>체력 +${restOf(D.B, s)}</small>${chibi(s.mate)}</button>` : `<button class="way${o.kind === 'risk' ? ' risk' : ''}" data-way="${i}">${icon(o.game)}<b>${P.GAME[o.game][0]}</b><small>${o.kind === 'risk' ? `고난도 · 틀리면 체력 -${has(D.B, s, 'risky') ? 1 : D.B.riskHurt}` : `${D.B.q}판`}</small>${o.kind === 'risk' ? chibi((s.team ?? [s.mate])[0]) : ''}</button>`);
  app.innerHTML = `<main class="page route"><ol class="trail" aria-label="파견 ${s.step + 1}/${D.B.steps + 1}">${Array.from({ length: D.B.steps + 1 }, (_, i) => `<li class="${i < s.step ? 'done' : i === s.step ? 'now' : ''}">${i === D.B.steps ? icon('flag') : i === s.step ? chibi(s.mate) : ''}</li>`).join('')}</ol><div class="duo"><div class="fig">${portrait(host, { mood: rest ? 3 : 2, name: h.name })}</div><p class="bub"><b>${h.name}</b>${esc(word)}</p></div><div class="ways">${rest ? '<button class="btn pri" data-act="next">다시 출발</button>' : s.opts.map(card).join('')}</div></main>`;
}
function beaten(s, ev) { // 그림자를 물리친 뒤. 이야기, 시대의 창, 다음 시대의 지도 순서로 이어진다
  phase('fall'); at = 'end'; trail = []; const f = findSub(D.B, s.sub).foe, n = f.stage + 1, last = n > D.B.stages.length, on = () => document.body.dataset.phase !== 'home', map = () => { shown = last ? f.stage : n; home(); }, open = () => { if (!ev.foe.first || last) { toast(last ? '여섯 그림자를 모두 물리쳤습니다' : '그림자를 다시 물리쳤습니다'); return map(); } phase('gate'); A.gate(app, { B: D.B, stage: n, team: s.team ?? [s.mate], sfx, onEnd: () => { if (on()) map(); } }); };
  setEra(f.stage); A.fall(app, { f, team: s.team, sfx, onEnd() { if (!on()) return; phase('tally'); sumUp(app, { B: D.B, s, cast: D.cast, gain: ev.gain, drops:ev.drops, sfx, onNext() { const l = scene9('won', s.sub); if (l.length) tale(l, open); else open(); } }); toTop(); } });
}
function finish(s) {
  P.stop(); const team = s.team ?? [s.mate], lv = (v) => team.map((m) => bondLevel(D.B, v.bond[m] ?? 0)), was = lv(S), e = settle(D.B, S, s); S = e.S; keep(); if (e.ev.foe?.win) return beaten(s, e.ev); if (e.ev.foe) { at = 'end'; trail = ['home', `sub:${s.sub}`]; phase('tally'); sumUp(app, { B: D.B, s, cast: D.cast, gain: e.ev.gain, sfx, onNext: () => go('home'), onAgain: ACT.retry }); return toTop(); } const now = lv(S), rose = team.filter((_, i) => now[i] > was[i]); at = 'end'; trail = s.sub ? ['home', `sub:${s.sub}`] : trail; if (e.ev.star === null) return list(s, rose, e.ev);
  const ev = e.ev, u = findSub(D.B, s.sub), next = nextSub(D.B, S.star), fresh = next !== s.sub && S.star[next] === undefined ? next : null;
  const leave = () => { if (ev.passed && !S.star[`b${u.stage}`]) { at = 'home'; trail = []; go(`sub:b${u.stage}`); toast('그림자가 나타났습니다'); } else if (fresh) { at = 'home'; trail = []; go(`sub:${fresh}`); } else go('home'); };
  after = () => { const l = due(D.B, S).filter((x) => x.id === s.sub); if (l.length) return tale(l, after); if (!ev.mate) return leave(); const who = ev.mate; ev.mate = null; phase('join'); U.join(app, { D, who, sfx, onNext: leave }); };
  const show = () => { phase('clear'); U.clear(app, { D, u, ev, bond: rose, bonds: S.bond, next: fresh || ev.passed, sfx, onNext: () => after(), onAgain: () => { if (ev.mate) return after(); at = 'home'; trail = []; go(`sub:${s.sub}`); }, onList: () => list(s, rose, ev, show) }); }; show();
}
function list(s, rose, ev, ret = null) { // 한 판마다의 기록. 체력이 다했거나 연습이 끝났을 때는 이 화면으로 끝난다
  phase('end'); const p = D.cast[s.mate], well = s.clear; top(`<h1>${ret ? '놀이 기록' : s.concept ? '연습 끝' : s.clear ? '파견 완료' : '조기 귀환'}</h1>`);
  app.innerHTML = `<main class="page end">${ret ? '' : `<div class="duo"><div class="fig">${portrait(s.mate, { mood: well ? 'happy' : 'hurt', name: p.name })}</div><div><p class="bub"><b>${p.name}</b>${esc(p[well ? 'good' : 'bad'][s.log.length % 3])}</p><dl class="nums mini"><div><dt>점수</dt><dd>${ev.score}<small>점</small></dd></div><div><dt>통과</dt><dd>${ev.ok}<small> / ${ev.all}</small></dd></div></dl></div></div>`}${rose.map((m) => `<p class="unlock">${icon('star')}${D.cast[m].name} 호감도 ${bondLevel(D.B, S.bond[m])}</p>`).join('')}<ul class="done">${s.log.map((l) => { const q = D.bank.byId.get(l.id), x = makeStoredRound(D.bank, l.g, l.id, l.k, l.v), ok = l.s >= D.B.ok; return `<li class="${ok ? 'ok' : 'no'}"><details><summary>${icon(ok ? 'ok' : 'no')}<span>${esc(q.n)}<small>${P.GAME[l.g][0]} · ${Math.round(l.s * 100)}점${l.x ? ' · 평균에서 뺌' : ''}</small></span></summary>${K.model(q, D.bank)}${x ? P.with3(D.bank, x) : ''}</details></li>`; }).join('')}</ul><div class="foot">${ret ? '<button class="btn pri" data-k="ret">결과로 돌아가기</button>' : s.sub ? '<button class="btn pri" data-act="retry">다시 도전</button>' : '<button class="btn pri" data-act="back">돌아가기</button>'}</div></main>`; toTop();
  $('[data-k=ret]', app)?.addEventListener('click', ret);
}
let drillN = 0;
function practice(g) { // 기록을 남기지 않는 놀이 연습. 열린 시대에서 낸다
  if (!IDS.includes(g)) return back(); const open = D.B.stages.filter((st) => stageOpen(D.B, S.star, st.id)).map((st) => st.id); let x = null;
  for (const some of [true, false]) { const all = D.bank.items.filter((q) => (!some || open.includes(Number(q.z[0]))) && fits(D.bank, g, Number(q.z[0]), q)); for (let i = 0; !x && all.length && i < 40; i++) { const q = all[(seed() + drillN++ * 37) % all.length]; x = makeRound(D.bank, g, q.id, seed() % 1e6 + drillN, Number(q.z[0])); } } if (!x) return back();
  let s = { mate: S.mate, node: { kind: 'train' }, hints: 1, log: Array(drillN % 3), hp: 5, max: 5, combo: 0, phase: 'play', q: { id: x.id } }; const play = () => P.start(app, { x, s, B: D.B, bank: D.bank, cast: D.cast, calm: S.set.calm, onHint: () => (s = { ...s, hints: 0, hinted: true }), onDone(a, art = 0) { const prior=S.arts[g]??0, rec=skillUp(g, art), score=grade(x,a), ok=score>=D.B.ok; const gain=reward(S.housing,art,ok,true,prior); S.housing=gain.h; rec.points=gain.points; keep(); sfx(ok ? 'good' : 'bad'); phase('report'); P.verdict(app, { r: { ok, score, hurt: 0 }, x, s, cast: D.cast, B: D.B, bank: D.bank, train: true, art: rec, onNext: () => practice(g) }); } }); setEra(Number(D.bank.byId.get(x.id).z[0])); show(x, play);
}
async function restore(text, quiet) { // 링크나 코드에서 기록을 읽는다. 이 기기에 기록이 있으면 어느 쪽을 쓸지 묻는다
  const v = await DB.parse(text), msg = (t) => { const m = $('#mvmsg'); if (m) m.textContent = t; else toast(t); }; if (!v) { if (!quiet) msg('링크가 올바르지 않습니다. 처음부터 끝까지 복사했는지 확인하십시오.'); return false; }
  offer = v; if (!DB.worth(S) || JSON.stringify(v) === JSON.stringify(S)) { ACT.take(); return true; } P.stop(); if (at === 'run' || at.startsWith('practice:')) home(); $$('.cover,.tale', app).forEach((e) => e.remove()); app.insertAdjacentHTML('beforeend', K.choice(D, S, v)); $('[data-act=take]', app).focus(); return true;
}
const warm = (k) => { const f = faceOf(D.B, 3, S.bond[k] ?? 0); return f === 4 && !S.bond[k] ? 3 : f; }; // 말을 걸 때의 표정. 호감도를 따른다
async function newest() { // 새 판이 있으면 다 받을 때까지 기다린다
  try { const r = await navigator.serviceWorker?.getRegistration(); await r?.update(); const w = r?.installing; if (w) await new Promise((ok) => w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') ok(); })); } catch { /* 통신이 끊기면 지금 판을 다시 연다 */ }
}
function watch(sw) { // 새 판을 받으면 첫 화면에서 저절로 바꾼다. 놀이를 하는 중에는 기다린다
  if (sw.controller) sw.addEventListener('controllerchange', () => { fresh = true; if (at === 'home') home(); });
  sw.register('sw.js').catch(() => {}); document.addEventListener('visibilitychange', () => { if (!document.hidden) sw.getRegistration().then((r) => r?.update()).catch(() => {}); });
}
const ACT = {
  'house-buy': (b) => {if(at!=='housing')return;const r=buy(S.housing,b.dataset.item);if(!r.ok)return;S.housing=r.h;keep();sfx('good');selectHouseItem(b.dataset.item);redraw();},
  'house-place': (b) => {if(at!=='housing')return;const h=place(S.housing,b.dataset.item);if(h===S.housing)return;S.housing=h;keep();redraw();},
  'house-tab': (b) => {if(at!=='housing')return;setHouseTab(b.dataset.item);redraw();},
  'house-select': (b) => {if(at!=='housing'||!S.housing.owned.includes(b.dataset.item))return;selectHouseItem(b.dataset.item);redraw();$('.house-editor',app)?.scrollIntoView({block:'nearest'});},
  'house-deselect': () => {if(at!=='housing')return;selectHouseItem(null);redraw();},
  'house-move': (b) => {if(at!=='housing')return;const h=moveFurniture(S.housing,b.dataset.item,Number(b.dataset.x),Number(b.dataset.y));if(h===S.housing)return;S.housing=h;keep();redraw();},
  'house-store': (b) => {if(at!=='housing')return;const h=storeFurniture(S.housing,b.dataset.item);if(h===S.housing)return;S.housing=h;keep();redraw();},
  'house-rug': (b) => {if(at!=='housing')return;const h=moveRug(place(S.housing,b.dataset.item),Number(b.dataset.x),Number(b.dataset.y));if(h===S.housing)return;S.housing=h;keep();redraw();},
  'house-wall': (b) => {if(at!=='housing')return;const h=moveWall(place(S.housing,b.dataset.item),b.dataset.side);if(h===S.housing)return;S.housing=h;keep();redraw();},
  'house-resident': (b) => {if(at!=='housing')return;const h=toggleResident(S.housing,b.dataset.item,owned(D.B,S.star),[S.mate,...S.team]);if(h===S.housing)return;S.housing=h;keep();redraw();},
  party: () => { const y = app.scrollTop; pick = suggest(D.B, S.star); render(); app.scrollTop = y; $('[data-act=party]', app)?.focus({ preventScroll: true }); }, home: () => go('home'), back, resume: () => { go('run'); }, next: step, depart: () => { const id = at.split(':')[1]; if (pick.length === crewSize(D.B, S.star, findSub(D.B, id))) enter(id, [...pick]); }, retry: () => { const id = trail.at(-1)?.split(':')[1]; at = 'home'; trail = []; go(id ? `sub:${id}` : 'home'); },
  talk: () => { const p = D.cast[S.mate]; line++; $('#talk').innerHTML = `<b>${p.name}</b>${esc(p.hi[line % 3])}`; live(p.hi[line % 3]); $('.desk .fig').innerHTML = portrait(S.mate, { mood: [warm(S.mate), 2, 3][line % 3], name: p.name }); },
  save: async () => { const r = await DB.copy(S); if (r.ok) return toast('저장했습니다. 이어하기 링크를 복사했습니다.'); if (at !== 'load') go('load'); const t = $('#code'); t.value = r.text; t.select(); $('#mvmsg').textContent = '저장했습니다. 이 창에서는 자동 복사가 막혀 있습니다. 위 링크를 길게 눌러 복사하십시오.'; },
  install: async () => { if (!prompt) return go('install'); const p = prompt; prompt = null; await p.prompt(); render(); },
  refresh: async () => { toast('새 판을 확인하고 있습니다.'); keep(); await Promise.race([newest(), new Promise((ok) => setTimeout(ok, 15000))]); location.reload(); },
  import: () => restore($('#code').value), take: () => { S = offer; offer = null; setSound(S.set.sound); setMusic(S.set.music); keep(); const n = Object.keys(S.log).length; shown = findSub(D.B, nextSub(D.B, S.star)).stage; go('home'); toast(`불러왔습니다. 만난 항목 ${n}개`); }, stay: () => { offer = null; $$('.cover', app).forEach((e) => e.remove()); if (document.body.dataset.phase === 'tale') render(); },
  wipe: (b) => { if (b.dataset.sure) { S = empty(D.B); keep(); b.textContent = '지웠습니다'; b.disabled = true; } else { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 모두 지워집니다'; } },
};
function suit(v) { // 옷장: 동료 고르기, 가진 옷 입기, 없는 옷 입혀 보기, 받기
  const [who, n, take] = v.split(':'), num = Number(n); let to = `closet:${who}`;
  if (take) { const was = S; S = takeSuit(D.B, S, who, num); if (S !== was) { sfx('good'); toast(`${D.cast[who].name}: ${D.B.stages[num - 1].name} 옷을 받았습니다.`); } } else if (n === 'auto') S = wear(D.B, S, who, null); else if (n !== undefined) { if (hasSuit(S, who, num)) S = wear(D.B, S, who, num); else to += `:${num}`; }
  const x = $('.heads', app)?.scrollLeft ?? 0; keep(); at = to; redraw(take ? `[data-suit="${who}:${num}"]` : `[data-suit="${v}"]`); const h = $('.heads', app), on = $('[aria-pressed=true]', h); h.scrollLeft = x; if (n === undefined) h.scrollLeft = Math.max(0, on.offsetLeft - (h.clientWidth - on.offsetWidth) / 2); if (n !== undefined) $('.fit7', app).scrollIntoView({ block: 'nearest' }); // 낮은 화면에서는 갈아입은 모습과 받기 단추가 보이게 올린다
}
function word(b) { // 공략집의 낱말 풀이. 문단 아래에 하나만 편다
  const p = b.closest('p'), was = b.getAttribute('aria-expanded') === 'true'; $$('.wd', p).forEach((v) => v.setAttribute('aria-expanded', 'false')); if (p.nextElementSibling?.matches('.mean')) p.nextElementSibling.remove(); if (was) return; b.setAttribute('aria-expanded', 'true'); const e = document.createElement('div'); e.className = 'mean'; e.innerHTML = `<b>${esc(b.textContent)}</b>${esc(b.dataset.word)}`; p.after(e); live(`${b.textContent}: ${b.dataset.word}`);
}
function turn(z) { const L = D.guide.list, n = L[L.findIndex((g) => g.z === z) + 1]; S.guide = { ...S.guide, r: [...new Set([...S.guide.r, z])] }; keep(); if (!n && trail.at(-1) === 'guide') trail.pop(); hop(n ? `gd:${n.z}` : 'guide'); }
let tap = { t: -1e9, x: 0, y: 0, at: '' };
function twice(e) { // 화면이 바뀐 직후 같은 자리를 한 번 더 누른 것은 두 번 누르기로 보고 넘긴다. 바로 근무가 시작되는 동료와 갈림길 단추에만 쓴다
  const was = tap; if (!e.isTrusted || !e.clientX) return false; tap = { t: e.timeStamp, x: e.clientX, y: e.clientY, at };
  return !!e.target.closest('[data-solo],[data-way]') && e.timeStamp - was.t < 350 && was.at !== at && Math.hypot(e.clientX - was.x, e.clientY - was.y) < 12;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('[data-go],[data-act],[data-way],[data-drill],[data-poke],[data-stage],[data-solo],[data-pick],[data-train],[data-q],[data-suit],[data-tale],[data-word],[data-read]'); if (!b || b.disabled || !S || twice(e)) return; const d = b.dataset;
  if (d.act === 'hint' || (d.act === 'next' && S.run?.phase !== 'rested')) return; sfx('tap'); // 문제 화면이 직접 맡는 단추
  if (d.q) G.act(d.q, e.detail); else if (d.suit) suit(d.suit); else if (d.tale) retell(d.tale); else if (d.word) word(b); else if (d.read) turn(d.read); else if (b.matches('.plot') && walkable(d.go.slice(4))) { const from = R.source(b), id = d.go.slice(4); at = `roam:${id}`; trail = ['home']; history.pushState({ in: 1 }, ''); roam(id, from); } else if (d.go) go(d.go); else if (d.way) { S.run = choose(D.bank, D.B, S.log, S.tick, S.run, Number(d.way)); keep(); draw(); } else if (d.drill) begin({ mate: S.mate, concept: d.drill }); else if (d.train) go(`practice:${d.train}`);
  else if (d.stage) { const n = Number(d.stage); if (n >= 1 && n <= D.B.stages.length) { shown = n; home(true); $(`.turn[data-stage="${n + 1}"]:not(:disabled),.turn`)?.focus({ preventScroll: true }); } } else if (d.solo) { if (at.startsWith('sub:')) enter(at.split(':')[1], [d.solo]); }
  else if (d.pick) { const u = findSub(D.B, at.split(':')[1]), y = app.scrollTop; pick = pick.includes(d.pick) ? pick.filter((m) => m !== d.pick) : [...pick, d.pick].slice(-u.team); render(); app.scrollTop = y; $(`[data-pick="${d.pick}"]`)?.focus({ preventScroll: true }); }
  else if (d.poke) { const p = D.cast[d.poke]; line++; const k = line % 9, m = [3, 2, 3, warm(d.poke), warm(d.poke), warm(d.poke), 1, 1, 1][k]; b.innerHTML = portrait(d.poke, { mood: m, name: p.name }); $('#talk').textContent = [...p.hi, ...p.good, ...p.bad][k]; } else ACT[d.act]?.(b);
});
app.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.plot')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
app.addEventListener('input', (e) => { G.typed(e.target); if (e.target.id === 'find') { const h = K.find(D, S, e.target.value); $('#found').innerHTML = h; $('#shelf').hidden = !!h; } });
app.addEventListener('change', (e) => { G.chosen(e.target); const k = e.target.dataset?.set; if (e.target.matches?.('[data-open]')) { S.star = { ...S.star }; if (e.target.checked) S.star.open = true; else delete S.star.open; keep(); toast(e.target.checked ? '모든 시대를 열었습니다.' : '별로 여는 방식으로 돌아왔습니다.'); } if (k) { S.set = { ...S.set, [k]: e.target.checked }; setSound(S.set.sound); setMusic(S.set.music); unlock(); keep(); } });
addEventListener('pointerdown', unlock, { passive: true });
addEventListener('paste', (e) => { const t = e.clipboardData?.getData('text') ?? ''; if (/#s=[zj]/.test(t) && S) { e.preventDefault(); restore(t); } }); // 어느 화면에서든 링크를 붙여 넣으면 복구한다
const fromLink = async () => { const h = location.hash; if (!h.startsWith('#s=')) return false; history.replaceState(history.state, '', location.pathname + location.search); return restore(h); };
addEventListener('hashchange', fromLink);
try {
  const lock = document.body.dataset.lock, [cast, balance, stages, skins, map, story, foes, guide, fight, land, small, land6, small6] = await Promise.all(['cast', 'balance', 'stages', 'skins', 'map', 'story', 'boss', 'guide', 'raid', 'world', 'worldmap', 'world6', 'worldmap6'].map(load)), [bank, old] = lock ? await openLock(app, lock, ['bank', 'past']) : await Promise.all(['bank', 'past'].map(load)), B = { ...balance, raid: fight, world: land, world6: land6, stages, story, foes, past: shelf(old) }; Object.assign(D, { chart: small, chart6: small6, bank: index(bank, B.past), cast, B, guide }); setCast(cast, skins); setWorn(() => S?.wear ?? {}); P.setLand(map);
  S = await DB.boot(D); setSound(S.set.sound); setMusic(S.set.music); setTune(eraNow); globalThis.__sim = { get s() { return S; }, D, round: () => round(D.bank, S.run), loops: loopCount, link: () => DB.copy(S).then((r) => r.text) }; shown = findSub(B, nextSub(B, S.star)).stage; let was = ''; try { was = sessionStorage.getItem('history-sim:at') ?? ''; } catch { /* 처음 연 창 */ }
  const link = location.hash.startsWith('#s='), quick = SEED !== null && !new URLSearchParams(location.search).has('title'); // 검사용 주소(seed)는 시작 화면을 건너뛴다
  if (link || quick || was === 'again' || (was === 'run' && S.run) || was.startsWith('gd:')) { home(); if (!(await fromLink())) { if (was === 'run' && S.run) ACT.resume(); else if (was.startsWith('gd:')) { go(was); trail = ['menu', 'guide']; } } } else start(); // 화면이 저절로 새로고침돼도 하던 문제와 읽던 장으로 돌아온다
  if ('serviceWorker' in navigator && document.body.dataset.build && location.protocol === 'https:' && !/claude/.test(location.hostname)) watch(navigator.serviceWorker);
} catch (e) { console.error(e); app.innerHTML = '<p class="boot">자료를 불러오지 못했습니다. 새로고침해 주십시오.</p>'; }
