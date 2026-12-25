// 시작 화면. 펼친 역사책 위에 시대마다 건물이 서고 그 앞에 세 주인공이 선다. 복구한 시대의 건물만 색이 돌아온다
import { $, el, esc } from './ui.js';
import { portrait } from './art.js';
import { pixel, paint } from './scene.js';
import { skyline } from './backs.js';
import { air, flash } from './stagefx.js';
const LEAD = [['blue', 6], ['yellow', 5], ['red', 3]], JAMO = 'ㄱㅎㅅㄴㅂㅏㅈㅗㅁㅓ'; // 가운데 사람을 맨 앞에 그린다
function book() { // 앞에서 내려다본 펼친 책
  const line = (y, a, b, o) => `<path d="M${a} ${y}Q${(a + b) / 2} ${y - 9} ${b} ${y + 3}" stroke="#4a4560" stroke-width="${2 + y / 90}" fill="none" opacity="${o}"/>`, rows = [48, 70, 95, 123, 154, 188, 225, 265], half = (m) => `<g${m ? ' transform="translate(480 0) scale(-1 1)"' : ''}><path d="M240 40Q150 6 66 26L-34 312Q110 280 240 322Z" fill="${m ? '#fffdf2' : '#fff6dc'}"/><path d="M240 40Q222 32 204 28L188 300Q216 306 240 322Z" fill="#cdb98a" opacity=".45"/>${rows.map((y, i) => line(y, 72 - y * 0.3, 212 - (i * 37) % 60, 0.16)).join('')}</g>`;
  return `<svg viewBox="0 0 480 350"><path d="M60 20L-60 330Q110 304 240 344Q370 304 540 330L420 20Z" fill="#12132c"/><path d="M62 26L-46 322Q110 292 240 334Q370 292 526 322L418 26Z" fill="#d9c79a"/>${half(0)}${half(1)}<path d="M240 40V322" stroke="#8d7a50" stroke-width="3"/></svg>`;
}
export function title(root, { cast, done, note, sfx, onStart }) { // done은 통과한 시대 수, note는 최근 진행 상황
  const box = el(`<button class="title9" aria-label="한국사 복구반. 화면을 누르면 시작합니다. ${esc(note)}"><span class="sky9" aria-hidden="true"><i class="rays9"></i><i class="sun9"></i></span><span class="art9" aria-hidden="true"><span class="land9">${pixel(`sky${done}`, skyline(done), 800, 260, 'px')}</span><span class="book9">${pixel('book9', book(), 480, 350, 'px')}</span>${[...JAMO].map((c, i) => `<i class="jamo9" style="--x:${(i * 37) % 100};--d:${-((i * 0.73) % 6)}s">${c}</i>`).join('')}<span class="logo9">${['한국사', '복구반'].map((w, n) => `<b>${[...w].map((c, i) => `<i style="--i:${n * 3 + i}">${c}</i>`).join('')}</b>`).join('')}<em>심화</em></span>${LEAD.map(([k, m]) => `<span class="lead9 l-${k}"><span>${portrait(k, { mood: m })}</span></span>`).join('')}</span><span class="go9" aria-hidden="true"><small>${esc(note)}</small><b>화면을 누르면 시작</b></span></button>`);
  root.innerHTML = ''; root.append(box); paint(box); air($('.sky9', box), 'glow', { n: 14 }); let gone = false;
  box.addEventListener('click', () => { if (gone) return; gone = true; sfx('press'); onStart(); flash(root, { top: 0.9 }); }); box.focus({ preventScroll: true });
}
