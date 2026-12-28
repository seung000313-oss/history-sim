let ctx = null, on = true;
export const setSound = (v) => { on = v; if (ctx) (v ? ctx.resume() : ctx.suspend()); };
export function unlock() { // iOS는 첫 터치 안에서만 소리를 켤 수 있다
  if (!on) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx ||= new AC();
  if (ctx.state === 'suspended') ctx.resume();
}
function play(node, gain, dur) {
  const g = ctx.createGain(), t = ctx.currentTime;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  node.connect(g).connect(ctx.destination);
  node.onended = () => { node.disconnect(); g.disconnect(); }; // 안 떼면 오래 켠 휴대폰에서 메모리가 쌓인다
  node.start(t); node.stop(t + dur);
}
function tone(freq, to, dur, gain = 0.2, type = 'sine') {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + dur);
  play(o, gain, dur);
}
let noiseBuf = null;
function noise(dur, gain) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf; s.loop = true;
  play(s, gain, dur);
}
const SFX = {
  tap: () => tone(520, 640, 0.07, 0.08),
  bad: () => { tone(220, 110, 0.28, 0.22, 'square'); },
  thud: () => { tone(150, 60, 0.12, 0.45); noise(0.05, 0.12); },
  shutter: () => { noise(0.05, 0.25); tone(1400, 700, 0.05, 0.12, 'square'); },
  hop: () => tone(420, 880, 0.12, 0.12, 'triangle'),
  tick: () => tone(740, 780, 0.05, 0.08),
  low: () => tone(392, 392, 0.22, 0.14, 'triangle'),
  high: () => tone(587, 587, 0.22, 0.14, 'triangle'),
  turn: () => tone(300, 900, 0.14, 0.14, 'square'),
  pull: () => { tone(180, 260, 0.14, 0.25, 'sawtooth'); },
  crack: () => { noise(0.12, 0.3); tone(900, 200, 0.1, 0.12, 'square'); },
  roll: () => { noise(0.25, 0.06); tone(300, 200, 0.3, 0.06); },
  win2: () => tone(440, 880, 0.22, 0.16, 'triangle'),
  miss: () => tone(260, 160, 0.2, 0.14, 'triangle'),
  win: () => { tone(523, 784, 0.2, 0.16, 'triangle'); setTimeout(() => ctx && on && tone(784, 1046, 0.35, 0.16, 'triangle'), 170); },
};
Object.assign(SFX, { // 이야기에서 쓰는 소리
  press: () => { noise(0.08, 0.2); tone(110, 70, 0.2, 0.4); setTimeout(() => ctx && on && tone(1200, 900, 0.05, 0.06, 'square'), 120); }, rumble: () => { noise(0.7, 0.16); tone(60, 38, 0.8, 0.4); }, bell: () => { tone(330, 326, 1.8, 0.16); tone(662, 656, 1.2, 0.06); }, latch: () => { tone(190, 90, 0.1, 0.4); setTimeout(() => ctx && on && tone(130, 60, 0.16, 0.45), 130); }, whistle: () => { tone(1800, 1900, 0.12, 0.08); setTimeout(() => ctx && on && tone(1800, 1950, 0.2, 0.08), 190); }, whoosh: () => { noise(0.22, 0.1); tone(200, 520, 0.2, 0.05); }, drip: () => { tone(900, 1500, 0.08, 0.1); }, thunder: () => { noise(0.9, 0.24); tone(80, 40, 0.9, 0.35, 'triangle'); },
});
Object.assign(SFX, { // 레이드의 무기와 타격
  bow: () => { noise(0.05, 0.05); tone(820, 260, 0.09, 0.07, 'triangle'); }, shot: () => { noise(0.09, 0.13); tone(190, 60, 0.1, 0.16); }, boom: () => { noise(0.22, 0.1); tone(120, 52, 0.24, 0.18); }, hit: () => { noise(0.04, 0.1); tone(230, 80, 0.07, 0.16, 'square'); }, smash: () => { noise(0.15, 0.3); tone(140, 36, 0.3, 0.5); tone(720, 120, 0.08, 0.1, 'square'); },
});
let streak = 0; export const setStreak = (n) => { streak = Math.min(7, n); }; // 연달아 맞히면 맞음 소리가 한 음씩 높아진다
SFX.good = () => { const f = 660 * 1.0595 ** [0, 2, 4, 7, 9, 12, 14, 16][streak]; tone(f, f * 1.5, 0.16, 0.16, 'triangle'); };
// 배경 음악. 시대마다 다섯 음을 뜯는 소리로 천천히 잇는다. 효과음이 나거나 대사가 나올 때는 줄인다(덕킹)
const SCALE = [[220, 262, 294, 330, 392], [196, 220, 262, 294, 330], [174, 196, 233, 262, 294], [196, 233, 262, 294, 349], [220, 262, 294, 330, 392], [165, 196, 220, 247, 294], [262, 294, 330, 392, 440]], PACE8 = [0.62, 0.66, 0.6, 0.56, 0.52, 0.84, 0.46], WALK = [0, 2, 1, 3, 2, 4, 3, 1, 0, 1, 2, 4, 3, 2, 1, 0]; let bus = null, bgm = false, eraOf = () => 0, beat = 0, due = 0, held = false;
export const setMusic = (v) => { bgm = v; if (!v && bus) bus.gain.setTargetAtTime(0, ctx.currentTime, 0.1); }, setTune = (f) => { eraOf = f; }, hold = (v) => { held = v; }; // hold는 이야기를 읽는 동안 음악을 낮춰 둔다
const level = () => (held ? 0.4 : 1), duck = (sec = 0.4) => { if (bus && bgm) { const g = bus.gain, t = ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(level() * 0.3, t, 0.03); g.setTargetAtTime(level(), t + sec, 0.25); } };
function pluck(f, at, gain, len) { const o = ctx.createOscillator(), h = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; h.frequency.value = f * 2.002; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(gain, at + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, at + len); o.connect(g); h.connect(g); g.connect(bus); o.onended = () => { o.disconnect(); h.disconnect(); g.disconnect(); }; o.start(at); h.start(at); o.stop(at + len); h.stop(at + len); }
setInterval(() => { // 소리가 켜져 있을 때만 0.8초 앞까지 적어 둔다
  if (!bgm || !on || !ctx || ctx.state !== 'running' || document.hidden) return; if (!bus) { bus = ctx.createGain(); bus.connect(ctx.destination); bus.gain.value = 0; } const t = ctx.currentTime; if (due < t) { due = t + 0.1; bus.gain.setTargetAtTime(level(), t, 0.6); }
  while (due < t + 0.8) { const e = eraOf(), s = SCALE[e] ?? SCALE[0], i = beat % 16, turn = Math.floor(beat / 16) % 4, k = (WALK[(i + turn * 5) % 16] + turn) % 5; if (i % 8 === 0) pluck(s[0] / 2, due, 0.05, 2.6); if (![3, 6, 11, 15].includes(i)) pluck(s[k] * (i === 5 && turn % 2 ? 2 : 1), due, 0.034, 1.5); due += PACE8[e] ?? 0.6; beat++; }
}, 300);
export const sfx = (name) => { if (on && ctx && ctx.state === 'running') { SFX[name]?.(); if (name !== 'tap' && name !== 'tick') duck(); } };
