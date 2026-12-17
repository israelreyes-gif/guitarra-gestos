import { getOutput } from './audio.js';

const DURATION = 2.8; // segundos de sonido generado por cuerda
const DECAY = 0.997;  // cuanto más cerca de 1, más dura la nota
const FADE = 0.25;    // fundido final para evitar el "clic"

// Cuerda pulsada (Karplus-Strong): una línea de retardo llena de ruido suave
// que se va promediando consigo misma, como una cuerda de nailon.
// `when` es el instante absoluto (en segundos del reloj de audio).
export function pluck(ctx, freq, when, volume = 0.3) {
  const sr = ctx.sampleRate;
  const period = Math.max(2, Math.round(sr / freq));
  const length = Math.floor(sr * DURATION);
  const buffer = ctx.createBuffer(1, length, sr);
  const data = buffer.getChannelData(0);

  // Excitación: ruido suavizado (paso bajo) = timbre cálido de nailon
  const line = new Float32Array(period);
  let prev = 0;
  let sum = 0;
  for (let i = 0; i < period; i++) {
    prev = prev * 0.7 + (Math.random() * 2 - 1) * 0.3;
    line[i] = prev;
    sum += prev;
  }
  const mean = sum / period;
  let peak = 0;
  for (let i = 0; i < period; i++) {
    line[i] -= mean;
    peak = Math.max(peak, Math.abs(line[i]));
  }
  for (let i = 0; i < period; i++) line[i] /= peak || 1;

  let idx = 0;
  for (let n = 0; n < length; n++) {
    const next = idx + 1 === period ? 0 : idx + 1;
    data[n] = line[idx];
    line[idx] = DECAY * 0.5 * (line[idx] + line[next]);
    idx = next;
  }

  // El periodo es un número entero de muestras, así que se afina exacto
  // cambiando la velocidad de reproducción.
  const rate = (freq * period) / sr;

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;

  const tone = ctx.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 3200;

  const amp = ctx.createGain();
  const end = when + DURATION / rate;
  amp.gain.setValueAtTime(volume, when);
  amp.gain.setValueAtTime(volume, end - FADE);
  amp.gain.linearRampToValueAtTime(0, end);

  source.connect(tone);
  tone.connect(amp);
  amp.connect(getOutput());
  source.start(when);
}
