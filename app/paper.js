// 시험지에서 자른 문항 그림(assets/paper)을 붙인다. 공개 주소에서는 잠긴 파일을 풀어서 쓴다
import { $, $$ } from './ui.js';
import { unseal } from './lock.js';
const got = new Map(), KEEP = 12; // 최근에 본 그림만 메모리에 둔다
async function take(s) {
  if (!got.has(s)) {
    const lock = document.body.dataset.lock, r = await fetch(`assets/paper/${s}.${lock ? 'enc' : 'webp'}`); if (!r.ok) throw Error(s);
    got.set(s, URL.createObjectURL(lock ? new Blob([await unseal(await r.arrayBuffer())], { type: 'image/webp' }) : await r.blob()));
    if (got.size > KEEP) { const old = got.keys().next().value; URL.revokeObjectURL(got.get(old)); got.delete(old); }
  } return got.get(s);
}
async function put(f) {
  f.textContent = '문제를 불러오는 중';
  try { const i = new Image(); i.src = await take(f.dataset.cut); i.alt = f.dataset.alt; await i.decode(); f.replaceChildren(i); f.classList.add('on6'); }
  catch { f.innerHTML = '<p>문제를 불러오지 못했습니다. 인터넷 연결을 확인하십시오.</p><button class="btn sm" type="button">다시 불러오기</button>'; $('button', f).onclick = () => put(f); }
}
export const hang = () => $$('.cut6').forEach((f) => put(f));
