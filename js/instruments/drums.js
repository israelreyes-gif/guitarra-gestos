import { DRUM_VOICES } from '../drum-voices.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Instrumento: batería. Se golpea con las manos hacia abajo y el sitio de la
// pantalla decide el tambor: 2 filas (arriba / abajo) por 3 columnas.
export const drums = {
  id: 'drums',
  name: 'Batería',
  icon: '🥁',
  control: 'pads',
  pads: [
    [
      { id: 'hihat', name: 'Charles' },
      { id: 'crash', name: 'Crash' },
      { id: 'ride', name: 'Ride' }
    ],
    [
      { id: 'snare', name: 'Caja' },
      { id: 'tom', name: 'Tom' },
      { id: 'kick', name: 'Bombo' }
    ]
  ],

  // speed = pantallas por segundo de la mano al golpear; más rápido = más fuerte
  hit(ctx, id, { speed = 3 } = {}) {
    DRUM_VOICES[id](ctx, clamp(0.35 + 0.12 * speed, 0.4, 1.0));
  }
};
