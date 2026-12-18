import { pianoChordNotes, PIANO_GROUPS } from './piano-chords.js';
import { playPianoNotes } from '../piano-play.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Instrumento: piano. Misma forma de tocar que la guitarra: la mano izquierda
// elige el acorde y la derecha lo toca con un golpe hacia abajo o hacia arriba.
export const piano = {
  id: 'piano',
  name: 'Piano',
  icon: '🎹',
  control: 'chords',
  chordGroups: PIANO_GROUPS,
  chordGroupNames: ['Mano alta', 'Mano baja'],
  rightHint: 'mueve la mano abierta arriba y abajo',

  // Abajo: acorde completo con bajo. Arriba: solo las notas agudas, más suave.
  play(ctx, chord, { direction = 'down', speed = 2 } = {}) {
    const down = direction === 'down';
    const notes = down ? pianoChordNotes(chord) : pianoChordNotes(chord).slice(1).reverse();
    const volume = clamp(0.045 + 0.02 * speed, 0.06, 0.12) * (down ? 1 : 0.7);
    const roll = clamp(0.02 - 0.004 * speed, 0.006, 0.016);
    playPianoNotes(ctx, notes, volume, roll);
  }
};
