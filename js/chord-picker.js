import { countFingers } from './fingers.js';

// Fotogramas seguidos que hay que ver lo mismo para cambiar de acorde
const STABLE_FRAMES = 4;

// `groups` es la lista de grupos de acordes del instrumento. Dentro de un
// grupo, 1 dedo = acorde 1, 2 dedos = acorde 2... Puño = silencia el acorde
// (cuerdas apagadas con la mano). Qué grupo se usa lo decide quien llama.
export function createChordPicker(groups) {
  let current = null;   // acorde activo
  let candidate = null; // lo que se ve ahora mismo
  let frames = 0;       // fotogramas seguidos viendo el candidato

  // Devuelve { chord, changed }. Si no se ve la mano izquierda, se mantiene
  // el último acorde.
  return function pick(leftHand, group = 0) {
    if (!leftHand) return { chord: current, changed: false };

    const chords = groups[group] || groups[0];
    const fingers = countFingers(leftHand);
    const seen = fingers >= 1 && fingers <= chords.length ? chords[fingers - 1] : null;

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
