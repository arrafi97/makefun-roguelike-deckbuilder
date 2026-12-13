// Tiny WebAudio synth: sea-shanty blips, cannon thumps and card snaps.
// No audio files, everything is oscillator + noise, created on first input.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.15, freq = 800, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  card() { tone(660, 0.08, 'triangle', 0.08, 990); },
  draw() { noise(0.06, 0.05, 2400); },
  hit() { noise(0.14, 0.2, 500); tone(120, 0.16, 'sine', 0.18, 55); },
  cannon() { noise(0.3, 0.28, 300); tone(80, 0.3, 'sine', 0.22, 40); },
  block() { tone(320, 0.1, 'square', 0.05, 240); },
  burn() { noise(0.2, 0.1, 1600); tone(880, 0.15, 'sawtooth', 0.03, 440); },
  hurt() { tone(200, 0.2, 'sawtooth', 0.1, 90); },
  coin() { tone(1320, 0.07, 'square', 0.05); tone(1760, 0.12, 'square', 0.05, null, 0.07); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.18, 'sine', 0.08, null, i * 0.09)); },
  win() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'triangle', 0.1, null, i * 0.18)); },
  turn() { tone(440, 0.09, 'triangle', 0.07, 587); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
