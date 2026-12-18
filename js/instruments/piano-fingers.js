import { pianoChordNotes } from './piano-chords.js';
import { playPianoNotes } from '../piano-play.js';

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// Instrumento: piano con un acorde por dedo. Cada dedo que baja es una tecla.
// Izquierda (con bajo): I, IV, V y vi de Do. Derecha (una octava más aguda,
// sin bajo): los otros acordes de la tonalidad.
// Orden de los dedos: índice, corazón, anular, meñique.
export const pianoFingers = {
  id: 'piano-fingers',
  name: 'Piano dedos',
  icon: '🎹',
  control: 'fingers',
  fingerChords: {
    left: ['C', 'F', 'G', 'Am'],
    right: ['Dm', 'Em', 'E', 'A']
  },

  // speed = tamaños de palma por segundo con los que baja el dedo
  playFinger(ctx, side, finger, { speed = 3 } = {}) {
    const chord = this.fingerChords[side][finger];
    const all = pianoChordNotes(chord);
    const notes = side === 'left' ? all : all.slice(1).map((n) => n + 12);
    const volume = clamp(0.05 + 0.008 * speed, 0.06, 0.12);
    playPianoNotes(ctx, notes, volume, 0.008);
    return chord;
  }
};
