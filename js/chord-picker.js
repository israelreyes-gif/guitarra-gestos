import { countFingers } from './fingers.js';

// Fotogramas seguidos que hay que ver lo mismo para cambiar de acorde
const STABLE_FRAMES = 4;

// `chords` es la lista del instrumento: 1 dedo = chords[0], 2 dedos =
// chords[1]... Puño = no cambia el acorde (se usa para el golpe).
export function createChordPicker(chords) {
  let current = null;   // acorde activo
  let candidate = null; // lo que se ve ahora mismo
  let frames = 0;       // fotogramas seguidos viendo el candidato

  // Devuelve { chord, changed, fist }. Si no se ve la mano izquierda, se
  // mantiene el último acorde.
  return function pick(leftHand) {
    if (!leftHand) return { chord: current, changed: false, fist: false };

    const fingers = countFingers(leftHand);

    if (fingers === 0) {
      candidate = null;
      frames = 0;
      return { chord: current, changed: false, fist: true };
    }

    const seen = fingers <= chords.length ? chords[fingers - 1] : null;

    if (seen === candidate) {
      frames++;
    } else {
      candidate = seen;
      frames = 1;
    }

    let changed = false;
    if (seen && frames >= STABLE_FRAMES && candidate !== current) {
      current = candidate;
      changed = true;
    }
    return { chord: current, changed, fist: false };
  };
}
