import { chordFrequencies } from './guitar-chords.js';
import { strumChord } from '../strum.js';
import { knock } from '../percussion.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Instrumento: guitarra española.
// Un instrumento dice cómo se llama, qué tipo de control usa y cómo suena.
export const guitar = {
  id: 'guitar',
  name: 'Guitarra española',
  icon: '🎸',
  control: 'chords',
  // Acordes que elige la mano izquierda: 1, 2, 3 y 4 dedos. Con la mano
  // arriba suena el primer grupo y con la mano abajo el segundo.
  chordGroups: [
    ['Am', 'G', 'F', 'E'],
    ['C', 'D', 'Em', 'A']
  ],
  chordGroupNames: ['Mano alta', 'Mano baja'],

  // speed = velocidad del gesto (pantallas por segundo). Más rápido suena
  // más fuerte y con las cuerdas más seguidas.
  play(ctx, chord, { direction = 'down', speed = 2 } = {}) {
    strumChord(ctx, chordFrequencies(chord), {
      direction,
      volume: clamp(0.12 + 0.05 * speed, 0.15, 0.4),
      spread: clamp(0.06 - 0.01 * speed, 0.015, 0.05)
    });
  },

  // Golpe sobre la tapa; más rápido = más fuerte
  hit(ctx, { speed = 2 } = {}) {
    knock(ctx, clamp(0.5 + 0.12 * speed, 0.6, 1.2));
  }
};
