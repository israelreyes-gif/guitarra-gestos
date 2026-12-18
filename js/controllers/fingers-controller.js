import { splitHands } from '../zones.js';
import { createFingerPress } from '../finger-press.js';
import { createChordButtons } from '../chord-buttons.js';
import { getAudio } from '../audio.js';

const SIDES = ['left', 'right'];
const FINGER_NAMES = ['índice', 'corazón', 'anular', 'meñique'];

// Control por dedos: cada dedo que baja toca su acorde. Sirve para cualquier
// instrumento con `fingerChords: { left: [4 acordes], right: [4 acordes] }` y
// `playFinger(ctx, lado, dedo, { speed })`, que devuelve el acorde tocado.
export function createFingersController(instrument) {
  const detectors = { left: createFingerPress(), right: createFingerPress() };
  const chords = instrument.fingerChords;
  let panel = null;

  return {
    hint:
      'Baja un dedo como si pulsaras una tecla (' +
      FINGER_NAMES.join(', ') +
      ') · Izquierda: ' +
      chords.left.join(' ') +
      ' · Derecha: ' +
      chords.right.join(' '),

    // Botones de apoyo: una fila por mano
    mount(root) {
      panel = createChordButtons(
        root,
        [chords.left, chords.right],
        ['Mano izquierda', 'Mano derecha'],
        (chord) => {
          const side = chords.left.includes(chord) ? 'left' : 'right';
          instrument.playFinger(getAudio(), side, chords[side].indexOf(chord));
        }
      );
    },

    unmount() {
      if (panel) panel.remove();
      panel = null;
    },

    update(hands, now) {
      const found = splitHands(hands);
      let label = '–';
      let highlight = null;

      for (const side of SIDES) {
        const hand = found[side];
        for (const { finger, speed } of detectors[side].update(hand, now)) {
          label = instrument.playFinger(getAudio(), side, finger, { speed });
          highlight = hand;
        }
      }

      return { label, highlight };
    }
  };
}
