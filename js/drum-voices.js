import { getMaster } from './audio.js';

// Sonidos de batería generados por código. Cada función recibe el contexto
// de audio, el volumen (0 a 1) y, si se quiere, a dónde van (por defecto la
// salida principal), y suena al momento.
const noiseCache = new WeakMap();
const METAL = [263, 400, 421, 474, 587, 845]; // 6 ondas cuadradas: metal de platillo

function noiseBuffer(ctx) {
  let buffer = noiseCache.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, buffer);
  }
  return buffer;
}

// Soplo de ruido filtrado que se apaga
function noise(ctx, dest, t, { type, freq, q = 0.7, level, decay }) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(level, t);
  amp.gain.exponentialRampToValueAtTime(0.0008, t + decay);
  src.connect(filter).connect(amp).connect(dest);
  src.start(t, Math.random() * 0.5);
  src.stop(t + decay + 0.02);
}

// Metal de platillo: ondas cuadradas desafinadas entre sí, filtradas
function metal(ctx, dest, t, { level, decay, high }) {
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 9000;
  band.Q.value = 0.4;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = high;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(level, t);
  amp.gain.exponentialRampToValueAtTime(0.0008, t + decay);
  band.connect(hp).connect(amp).connect(dest);
  for (const f of METAL) {
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = f;
    osc.connect(band);
    osc.start(t);
    osc.stop(t + decay + 0.02);
  }
}

// Tambor con tono que baja: bombo y toms
function thump(ctx, dest, t, { from, to, drop, level, decay }) {
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + drop);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(level, t);
  amp.gain.exponentialRampToValueAtTime(0.0008, t + decay);
  osc.connect(amp).connect(dest);
  osc.start(t);
  osc.stop(t + decay + 0.02);
}

export const DRUM_VOICES = {
  kick(ctx, v, dest = getMaster()) {
    const t = ctx.currentTime + 0.005;
    thump(ctx, dest, t, { from: 160, to: 48, drop: 0.09, level: v * 1.0, decay: 0.45 });
    noise(ctx, dest, t, { type: 'lowpass', freq: 2500, level: v * 0.35, decay: 0.012 });
  },
  snare(ctx, v, dest = getMaster()) {
    const t = ctx.currentTime + 0.005;
    thump(ctx, dest, t, { from: 220, to: 170, drop: 0.05, level: v * 0.5, decay: 0.12 });
    thump(ctx, dest, t, { from: 340, to: 290, drop: 0.05, level: v * 0.25, decay: 0.09 });
    noise(ctx, dest, t, { type: 'highpass', freq: 1800, level: v * 0.7, decay: 0.22 });
  },
  tom(ctx, v, dest = getMaster()) {
    const t = ctx.currentTime + 0.005;
    thump(ctx, dest, t, { from: 200, to: 105, drop: 0.12, level: v * 0.9, decay: 0.38 });
    noise(ctx, dest, t, { type: 'bandpass', freq: 900, level: v * 0.25, decay: 0.03 });
  },
  hihat(ctx, v, dest = getMaster()) {
    const t = ctx.currentTime + 0.005;
    metal(ctx, dest, t, { level: v * 0.3, decay: 0.07, high: 7000 });
    noise(ctx, dest, t, { type: 'highpass', freq: 8000, level: v * 0.45, decay: 0.05 });
  },
  crash(ctx, v, dest = getMaster()) {
    const t = ctx.currentTime + 0.005;
    metal(ctx, dest, t, { level: v * 0.15, decay: 1.7, high: 4000 });
    noise(ctx, dest, t, { type: 'highpass', freq: 3500, level: v * 0.3, decay: 1.4 });
  },
  ride(ctx, v, dest = getMaster()) {
    const t = ctx.currentTime + 0.005;
    metal(ctx, dest, t, { level: v * 0.14, decay: 1.2, high: 5000 });
    noise(ctx, dest, t, { type: 'highpass', freq: 6500, level: v * 0.12, decay: 0.7 });
    thump(ctx, dest, t, { from: 1300, to: 1250, drop: 0.05, level: v * 0.05, decay: 0.5 });
  }
};
