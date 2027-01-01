// 지도에서 나누는 대화. data/talk.txt를 읽어 사람마다 첫마디, 묻는 말, 대답으로 나누고 대화의 순서를 정한다
export const LORE = ['eulji', 'jangbogo', 'seohui', 'mongju', 'sejong', 'sunsin', 'jeongjo', 'yakyong', 'jeonbongjun', 'junggeun', 'gwansun', 'beomdo', 'bonggil', 'dongju']; // 이야기가 있는 사람
export const cleanLore = (v) => (Array.isArray(v) ? LORE.filter((k) => v.includes(k)) : []);
const line = (s) => { const [t, src] = s.split('@@'); return src ? { t: t.trim(), src: src.trim() } : { t: t.trim() }; }, bad = (n, s) => { throw Error(`talk.txt ${n}줄: ${s}`); };
export function parse(text) {
  const D = { people: {}, lore: {}, chat: {}, pals: [], walk: {}, touch: {} }; let part = '', p = null, a = null, l = null, out = null, q = null, c = null, zone = '';
  text.split('\n').forEach((raw, i) => {
    const s = raw.trim(), n = i + 1, h = s[0], rest = s.slice(1).trim(); if (!s || s.startsWith('//')) return; if (s.startsWith('== ')) { part = s.slice(3); return; }
    if (part === 'people') {
      if (h === '=') p.open.push(line(rest)); else if (h === '?') { a = { q: rest, a: [], more: [] }; p.ask.push(a); } else if (h === '&') { a = { q: rest, a: [] }; p.ask.at(-1).more.push(a); } else if (h === '-') a.a.push(line(rest)); else if (/^\w+$/.test(s)) p = D.people[s] = { open: [], ask: [] }; else bad(n, s);
    } else if (part === 'lore') {
      if (h === '#') { const [k, title, src] = rest.split('|').map((v) => v.trim()); l = D.lore[k] = { title, src, cast: {}, beats: [] }; out = l.beats; q = null; } else if (h === '@') { const m = /^(\w+) (.+?) ((?:robe|skirt|suit|uni|armor|monk|hemp) .+)$/.exec(rest) ?? bad(n, s); l.cast[m[1]] = { name: m[2], dress: m[3] }; } else if (h === '*') out.push({ k: 'tell', t: rest });
      else if (s.startsWith('??')) { q = { k: 'ask', t: s.slice(2).trim(), opts: [] }; l.beats.push(q); } else if (s.startsWith('[]')) { const o = { q: s.slice(2).trim(), beats: [] }; q.opts.push(o); out = o.beats; } else if (s === ']') { out = l.beats; q = null; } else if (h === '!') { const [v, x] = rest.split(' '); out.push({ k: 'fx', v, x }); } else { const m = /^(\w+): (.+)$/.exec(s) ?? bad(n, s); out.push({ k: 'say', who: m[1], ...line(m[2]) }); }
    } else if (part === 'chat' || part === 'pals') {
      if (h === '#') zone = rest; else if (h === '@') { c = { who: rest.split(' '), say: [] }; (part === 'pals' ? D.pals : (D.chat[zone] ??= [])).push(c); } else { const m = /^(\w+): (.+)$/.exec(s) ?? bad(n, s); c.say.push([m[1], m[2]]); }
    } else if (part === 'touch') { const [kinds, verb, bit, sfx, ...lines] = s.split('|').map((v) => v.trim()); if (!lines.length) bad(n, s); for (const k of kinds.split(',')) D.touch[k] = { verb, bit, sfx, lines };
    } else if (part === 'walk') { if (h === '#') zone = rest; else { const [name, dress, ...lines] = s.split('|').map((v) => v.trim()); (D.walk[zone] ??= []).push({ name, dress, lines }); } } else bad(n, s);
  }); return D;
}
// 대화 한 번. 고르는 곳에서는 { pick: [보기] }, 말할 때는 { line, mine }, 끝나면 null을 돌려준다
export function chat(P, lore = null) {
  const done = new Set(); let queue = P.open.map((v) => ({ line: v })), from = null;
  const list = () => [...(from ? from.more.filter((v) => !done.has(v)) : P.ask.filter((v) => !done.has(v))).map((v) => ({ q: v.q, v })), ...(!from && lore ? [{ q: lore, lore: true }] : []), from ? { q: '다른 이야기를 묻는다', back: true } : { q: '이만 가 본다', end: true }];
  return { next() { if (queue.length) return queue.shift(); if (from && !from.more.some((v) => !done.has(v))) from = null; return { pick: list() }; }, choose(o) { if (o.end || o.lore) return null; if (o.back) { from = null; return this.next(); } done.add(o.v); queue = o.v.a.map((v, i) => ({ line: v, mine: i ? null : o.v.q })); if (o.v.more?.length) from = o.v; else if (from) from = null; return this.next(); } }; // 이어 묻는 말은 하나만 고른다. 고른 쪽의 대답만 듣고 처음으로 돌아간다
}
export function player(L) { // 이야기를 차례로 넘긴다. 고른 보기에 따라 사이에 들어가는 장면이 다르다
  let queue = [...L.beats], ask = null; return { next() { if (ask) return ask; const b = queue.shift() ?? null; if (b?.k === 'ask') ask = b; return b; }, choose(i) { queue = [...ask.opts[i].beats, ...queue]; ask = null; return this.next(); }, get left() { return queue.length; } };
}
