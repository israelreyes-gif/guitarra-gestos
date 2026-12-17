import { pluck } from './pluck.js';

// Rasguea un acorde: las cuerdas van sonando una tras otra.
// direction: 'down' (de grave a aguda) o 'up' (de aguda a grave)
// spread: segundos entre una cuerda y la siguiente (menos = rasgueo más rápido)
export function strumChord(ctx, freqs, options = {}) {
  const { direction = 'down', spread = 0.035, volume = 0.3 } = options;
  const notes = direction === 'down' ? freqs : freqs.slice().reverse();
  const start = ctx.currentTime + 0.02;
  notes.forEach((freq, i) => pluck(ctx, freq, start + i * spread, volume));
}
