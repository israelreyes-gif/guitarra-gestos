import { getOutput } from './audio.js';

// Modos de la caja de la guitarra: [frecuencia en Hz, fuerza, duración en s].
// Una tapa de madera golpeada suena como varias resonancias que se apagan
// muy deprisa (más graves = duran más).
const MODES = [
  [98, 1.0, 0.16],   // aire de la caja
  [190, 0.8, 0.12],  // tapa
  [290, 0.55, 0.09],
  [440, 0.35, 0.07],
  [690, 0.2, 0.05]
];

// Golpe flamenco: la yema del dedo anular sobre la tapa.
// volume: 0 a 1.
export function knock(ctx, volume = 0.6) {
  const out = getOutput();
  const t = ctx.currentTime + 0.01;

  // Resonancias de la madera, con una pequeña caída de tono al principio
  for (const [freq, strength, decay] of MODES) {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.frequency.setValueAtTime(freq * 1.12, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.03);
    amp.gain.setValueAtTime(volume * strength, t);
    amp.gain.exponentialRampToValueAtTime(0.0008, t + decay);
    osc.connect(amp).connect(out);
    osc.start(t);
    osc.stop(t + decay + 0.02);
  }

  // Ataque: la uña y la yema contra la madera (ruido brillante muy corto)
  const length = Math.floor(ctx.sampleRate * 0.03);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 2400;
  band.Q.value = 0.7;
  const click = ctx.createGain();
  click.gain.setValueAtTime(volume * 0.9, t);
  click.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
  noise.connect(band).connect(click).connect(out);
  noise.start(t);
}
