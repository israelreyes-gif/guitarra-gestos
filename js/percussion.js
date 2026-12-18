import { getOutput } from './audio.js';

// Golpe seco sobre la tapa de la guitarra (golpe flamenco).
// Dos partes: un "thump" grave que baja de tono y un chasquido corto de ruido.
// volume: 0 a 1.
export function knock(ctx, volume = 0.5) {
  const out = getOutput();
  const t = ctx.currentTime + 0.01;

  // Thump: seno que cae de 170 Hz a 55 Hz
  const osc = ctx.createOscillator();
  const bodyGain = ctx.createGain();
  osc.frequency.setValueAtTime(170, t);
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.09);
  bodyGain.gain.setValueAtTime(volume, t);
  bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  osc.connect(bodyGain).connect(out);
  osc.start(t);
  osc.stop(t + 0.2);

  // Chasquido: 45 ms de ruido filtrado hacia los 1500 Hz
  const length = Math.floor(ctx.sampleRate * 0.045);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1500;
  filter.Q.value = 0.8;
  const clickGain = ctx.createGain();
  clickGain.gain.setValueAtTime(volume * 0.6, t);
  clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
  noise.connect(filter).connect(clickGain).connect(out);
  noise.start(t);
}
