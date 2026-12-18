import { pluck } from './pluck.js';

// Rasguea un acorde: las cuerdas van sonando una tras otra.
// direction: 'down' (de grave a aguda) o 'up' (de aguda a grave)
// spread: segundos entre una cuerda y la siguiente (menos = rasgueo más rápido)
//
// Como en una guitarra de verdad:
// - hacia abajo suenan las 6 cuerdas; hacia arriba solo las 4 agudas y más suave
// - cada cuerda varía un poco en el momento y la fuerza (nunca igual dos veces)
export function strumChord(ctx, freqs, options = {}) {
  const { direction = 'down', spread = 0.035, volume = 0.3 } = options;
  const down = direction === 'down';
  const notes = down ? freqs : freqs.slice(2).reverse();
  const level = down ? volume : volume * 0.7;
  const start = ctx.currentTime + 0.02;

  notes.forEach((freq, i) => {
    const jitter = (Math.random() - 0.5) * 0.3 * spread;
    const accent = 1 + (Math.random() - 0.5) * 0.2;
    // Hacia abajo la uña sale de los bajos con más fuerza
    const taper = down ? 1 - 0.12 * (i / Math.max(1, notes.length - 1)) : 1;
    const when = start + Math.max(0, i * spread + jitter);
    pluck(ctx, freq, when, level * accent * taper);
  });
}
