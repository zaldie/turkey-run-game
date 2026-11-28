// No Gravy Tonight! — every sound is synthesized with WebAudio. No audio files, no network.

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type = 'square', vol = 0.16, when = 0, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.12, when = 0, freq = 1200) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

// A turkey gobble: a fast warbling burst of low square blips.
export function sfxGobble() {
  for (let i = 0; i < 7; i++) tone(180 + Math.random() * 60, 0.05, 'square', 0.13, i * 0.055, 120);
}

export function sfxSquawk() {
  tone(880, 0.16, 'sawtooth', 0.14, 0, 320);
  tone(1170, 0.1, 'sawtooth', 0.1, 0.05, 500);
}

export function sfxJump() {
  noise(0.14, 0.07, 0, 900);
  tone(300, 0.12, 'sine', 0.06, 0, 620);
}

export function sfxDash() {
  noise(0.22, 0.13, 0, 2200);
}

export function sfxCorn() {
  tone(1318, 0.07, 'triangle', 0.14);
  tone(1760, 0.1, 'triangle', 0.12, 0.06);
}

export function sfxFeather() {
  tone(988, 0.09, 'triangle', 0.13);
  tone(1318, 0.09, 'triangle', 0.13, 0.08);
  tone(1975, 0.14, 'triangle', 0.12, 0.16);
}

export function sfxHit() {
  tone(140, 0.22, 'sawtooth', 0.2, 0, 60);
  noise(0.18, 0.16, 0, 500);
  sfxSquawk();
}

export function sfxOven() {
  noise(0.5, 0.1, 0, 300);
  tone(70, 0.5, 'sine', 0.12, 0, 45);
}

export function sfxNearMiss() {
  noise(0.1, 0.09, 0, 3400);
}

export function sfxPotLand() {
  // an iron clang: low thud, a noise strike, two detuned metal pings
  tone(130, 0.16, 'square', 0.18, 0, 55);
  noise(0.1, 0.14, 0, 2600);
  tone(1244, 0.22, 'sine', 0.07);
  tone(1866, 0.14, 'sine', 0.05, 0.012);
}

export function sfxZone() {
  // a bright two-pluck chime as the zone banner lands
  tone(784, 0.1, 'triangle', 0.13);
  tone(1175, 0.16, 'triangle', 0.12, 0.08);
}

export function sfxCaught() {
  tone(392, 0.25, 'triangle', 0.16);
  tone(330, 0.25, 'triangle', 0.16, 0.24);
  tone(262, 0.5, 'triangle', 0.16, 0.48);
}

export function sfxEscaped() {
  const notes = [523, 659, 784, 1046, 784, 1046, 1318];
  notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.14, i * 0.11));
  sfxGobble();
}

// A short, cheerful banjo-ish loop: bass note plus two plucks per beat, in C major.
const BASS = [131, 98, 110, 98];
const PLUCK = [523, 659, 784, 659, 587, 784, 880, 784];

export function startMusic() {
  if (!ctx || musicTimer) return;
  musicStep = 0;
  musicTimer = setInterval(() => {
    if (!ctx || muted) return;
    const beat = musicStep % 8;
    if (beat % 2 === 0) tone(BASS[(musicStep >> 1) % 4], 0.22, 'triangle', 0.07);
    tone(PLUCK[musicStep % 8], 0.09, 'triangle', 0.045);
    musicStep++;
  }, 168);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}
