import { CATALOG, balance } from '../core/housing.js';
import { top, esc } from './ui.js';
import { roomMarkup } from './housing-room.js';

const art = x => {
  const c=x.color;
  if(x.slot==='floor')return `<rect x="8" y="30" width="64" height="24" rx="2" fill="${c}" stroke="#634c34" stroke-width="2"/>${[13,25,37,49,61].map(a=>`<path d="M${a} 34l6 8-6 8-6-8z" stroke="#ebd9ab" opacity=".65" fill="none"/>`).join('')}`;
  if(x.slot==='wall')return `<rect x="8" y="4" width="64" height="52" rx="2" fill="${c}" stroke="#463a2c" stroke-width="3"/><path d="M10 48L29 18 42 36 54 14 70 48Z" fill="#e2d6b9" opacity=".65"/><path d="M31 5v50M50 5v50" stroke="#694d34" stroke-width="2"/>`;
  if(['table','chest','shelf','cabinet'].includes(x.id))return `<rect x="10" y="${x.id==='table'?32:14}" width="60" height="${x.id==='table'?12:36}" rx="2" fill="${c}" stroke="#352c27" stroke-width="3"/><path d="M14 48v9M66 48v9M15 30h50M40 15v35" stroke="#4b3625" stroke-width="3"/><circle cx="36" cy="31" r="2" fill="#dab463"/><circle cx="44" cy="31" r="2" fill="#dab463"/>${x.id==='shelf'?'<path d="M19 16v13m8-13v13m24-13v13m8-13v13" stroke="#ead2a5" stroke-width="5"/>':''}`;
  if(x.id==='bonsai')return `<path d="M40 42v-22" stroke="#65452e" stroke-width="4"/><path d="M18 21Q22 3 40 14Q65 1 64 23Q57 35 41 27Q29 35 18 21" fill="${c}" stroke="#284336" stroke-width="2"/><path d="M26 38h28l-4 18H30z" fill="#b67d55" stroke="#463a2c" stroke-width="2"/>`;
  if(x.id==='lamp'||x.id==='incense')return `<path d="M21 47h38l-6 8H27zM38 47V21h4v26" fill="${c}" stroke="#553d2d" stroke-width="2"/><path d="M40 4q16 18 0 24Q24 22 40 4" fill="#efaa44"/><ellipse cx="40" cy="32" rx="15" ry="4" fill="#ddaf65"/>`;
  return `<path d="M30 6h20v7Q70 24 61 43L51 55H29L19 43Q10 24 30 13Z" fill="${c}" stroke="#493d30" stroke-width="2"/><path d="M23 30q18-10 34 0M26 40q15-10 28 0" fill="none" stroke="#e5d6b5" stroke-width="2" opacity=".8"/>`;
};
const picture=x=>`<svg viewBox="0 0 80 60" aria-hidden="true">${art(x)}</svg>`;
const slots={floor:'바닥',wall:'벽 장식',left:'왼쪽 가구',right:'오른쪽 가구',center:'중앙 장식'};
export function housing(D,S){
 top('<h1>복구반 숙소</h1>');
 const h=S.housing,b=balance(h);
 return `<section class="home-wallet"><b>기예 포인트</b><strong>${b.toLocaleString('ko-KR')} P</strong><small>누적 획득 ${h.earned.toLocaleString('ko-KR')} P · 판정 통과 시 최대 20 P</small></section>${roomMarkup(D,S)}<p class="tip2">가구는 슬롯별로 배치됩니다. 보유한 가구는 무료로 바꾸며 이미 산 가구를 다시 살 필요가 없습니다. 급수·체력에는 영향을 주지 않습니다.</p><section class="house-shop"><h2 class="sh">가구와 장식</h2>${Object.keys(slots).map(slot=>`<h3>${slots[slot]}</h3><div class="house-items">${CATALOG.filter(x=>x.slot===slot).map(x=>{const own=h.owned.includes(x.id),on=h.placed[slot]===x.id;return `<article class="house-card">${picture(x)}<b>${esc(x.name)}</b><small>${on?'배치 중':own?'보유 중':x.price+' P'}</small><button class="btn ${own?'':'pri'}" data-act="${own?'house-place':'house-buy'}" data-item="${x.id}" ${on||(!own&&b<x.price)?'disabled':''}>${on?'배치 중':own?'배치하기':'구매·배치'}</button></article>`}).join('')}</div>`).join('')}</section>`;
}
