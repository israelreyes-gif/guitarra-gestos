import { countFingers } from './fingers.js';

// Dedos levantados -> acorde (cadencia andaluza). Puño = sin acorde.
const BY_FINGERS = { 1: 'Am', 2: 'G', 3: 'F', 4: 'E' };

// Fotogramas seguidos que hay que ver lo mismo para cambiar de acorde
const STABLE_FRAMES = 4;

export function createChordPicker() {
  let current = null;   // acorde activo
  let candidate = null; // lo que se ve ahora mismo
  let frames = 0;       // fotogramas seguidos viendo el candidato

  // Devuelve { chord, changed }. Si no se ve la mano izquierda, se mantiene
  // el último acorde.
  return function pick(leftHand) {
    if (!leftHand) return { chord: current, changed: false };

    const seen = BY_FINGERS[countFingers(leftHand)] || null;
    if (seen === candidate) {
      frames++;
    } else {
      candidate = seen;
      frames = 1;
    }

    let changed = false;
    if (frames >= STABLE_FRAMES && candidate !== current) {
      current = candidate;
      changed = true;
    }
    return { chord: current, changed };
  };
}
